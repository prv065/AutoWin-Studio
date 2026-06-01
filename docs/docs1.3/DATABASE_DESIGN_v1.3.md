# AutoWin Studio v1.3 数据库设计文档

**文档版本**: 1.1.0  
**编写日期**: 2026-06-01  
**数据库**: MySQL 8.0  
**字符集**: utf8mb4  
**排序规则**: utf8mb4_unicode_ci  

---

## 一、数据库ER图（实体关系图）

### 1.1 核心实体关系

```
┌──────────────┐       ┌──────────────┐       ┌──────────────┐
│  sys_admins   │       │  paas_admins  │       │    users      │
│──────────────│       │──────────────│       │──────────────│
│ id (PK)      │       │ id (PK)      │       │ id (PK)      │
│ username     │       │ username     │       │ username     │
│ password_hash│       │ password_hash│       │ password_hash│
│ password_salt│       │ password_salt│       │ password_salt│
│ role         │       │ role         │       │ role         │
└──────────────┘       └──────────────┘       │ org_id (FK)  │
                                               │ team_id (FK) │
                                               └──────┬───────┘
                                                      │
                       ┌──────────────┐                │
                       │organizations │←───────────────┘
                       │──────────────│
                       │ id (PK)      │
                       │ name         │        ┌──────────────┐
                       │ parent_id(FK)│──────→ │organizations │(自引用)
                       │ tenant_id    │        │  (parent)    │
                       │ path         │        └──────────────┘
                       │ status       │
                       └──────┬───────┘
                              │
              ┌───────────────┼───────────────┐
              │               │               │
              ▼               ▼               ▼
    ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
    │  user_groups  │ │   devices    │ │  policies    │
    │──────────────│ │──────────────│ │──────────────│
    │ id (PK)      │ │ id (PK)      │ │ id (PK)      │
    │ org_id (FK)  │ │ user_id (FK) │ │ org_id (FK)  │
    │ name         │ │ device_name  │ │ name         │
    │ type         │ │ device_id    │ │ type         │
    │ conditions   │ │ platform     │ │ config       │
    └──────┬───────┘ │ status       │ └──────┬───────┘
           │         └──────────────┘        │
           │                                   │
           ▼                                   ▼
    ┌──────────────┐                 ┌──────────────┐
    │user_group_   │                 │policy_       │
    │  members     │                 │  targets     │
    │──────────────│                 │──────────────│
    │ id (PK)      │                 │ id (PK)      │
    │ group_id(FK) │                 │ policy_id(FK)│
    │ user_id (FK) │                 │ target_type  │
    └──────────────┘                 │ target_id    │
                                     └──────────────┘

┌──────────────┐       ┌──────────────────┐       ┌──────────────┐
│notifications │       │notification_     │       │notification_ │
│──────────────│       │  targets         │       │  reads       │
│ id (PK)      │       │──────────────│   │       │──────────────│
│ tenant_id    │──────→│ id (PK)      │   │       │ id (PK)      │
│ title        │       │ notification │   │       │ notification │
│ content      │       │   _id (FK)   │←──┤──────→│   _id (FK)   │
│ type         │       │ target_type  │   │       │ user_id (FK) │
│ level        │       │ target_id    │   │       │ read_at      │
│ status       │       └──────────────┘   │       └──────────────┘
│ is_pinned    │                          │
│ publish_at   │                          │
│ expire_at    │                          │
│ created_by   │                          │
└──────────────┘                          │
                                          │
┌──────────────┐       ┌──────────────┐   │
│client_       │       │  versions_   │   │
│  versions    │       │  targets     │   │
│──────────────│       │──────────────│   │
│ id (PK)      │──────→│ id (PK)      │   │
│ version      │       │ version_id   │   │
│ platform     │       │   _id (FK)   │   │
│ file_url     │       │ target_type  │   │
│ file_size    │       │ target_id    │   │
│ sha256       │       └──────────────┘   │
│ is_force     │                          │
│ status       │                          │
│ grayscale_%  │                          │
│ grayscale_   │                          │
│   mode       │                          │
└──────────────┘                          │
                                          │
┌──────────────┐       ┌──────────────┐   │
│password_     │       │  audit_logs  │   │
│  history     │       │──────────────│   │
│──────────────│       │ id (PK)      │   │
│ id (PK)      │       │ user_id      │───┘
│ user_id (FK) │       │ user_type    │
│ password_hash│       │ action       │
│ password_salt│       │ resource     │
│ created_at   │       │ detail       │
└──────────────┘       │ ip_address   │
                       │ user_agent   │
┌──────────────┐       │ created_at   │
│system_config │       └──────────────┘
│──────────────│
│ id (PK)      │       ┌──────────────────┐
│ config_key   │       │notification_     │
│ config_value │       │  push_log        │
│ description  │       │──────────────────│
│ created_at   │       │ id (PK)          │
│ updated_at   │       │ notification_id  │
└──────────────┘       │ user_id          │
                       │ channel          │
┌──────────────┐       │ status           │
│   licenses   │       │ retry_count      │
│──────────────│       │ error_message    │
│ id (PK)      │       │ created_at       │
│ license_id   │       └──────────────────┘
│ machine_code │
│ contact_name │       ┌──────────────────┐
│ contact_phone│       │license_          │
│ max_users    │       │  allocations     │
│ max_devices  │       │──────────────────│
│ valid_from   │       │ id (PK)          │
│ valid_to     │       │ license_id (FK)  │
│ modules      │       │ org_id (FK)      │
│ status       │       │ allocated_users  │
│ file_path    │       │ allocated_devices│
│ issued_at    │       │ allocated_modules│
│ issued_by    │       │ valid_to         │
│ created_at   │       │ status           │
│ updated_at   │       │ created_at       │
└──────┬───────┘       │ updated_at       │
       │               └──────────────────┘
       │
       ▼               ┌──────────────────┐
┌──────────────┐       │import_tasks      │
│license_      │       │──────────────────│
│  change_log  │       │ id (PK)          │
│──────────────│       │ task_id          │
│ id (PK)      │       │ file_name        │
│ license_id   │       │ total_rows       │
│   (FK)       │       │ success_count    │
│ change_type  │       │ fail_count       │
│ old_value    │       │ skip_count       │
│ new_value    │       │ status           │
│ changed_by   │       │ error_file_path  │
│ created_at   │       │ created_by       │
└──────────────┘       │ created_at       │
                       │ updated_at       │
                       └──────────────────┘
```

### 1.2 实体关系说明

| 关系 | 类型 | 说明 |
|------|------|------|
| organizations → organizations | 1:N 自引用 | 组织树形结构，parent_id指向父组织 |
| organizations → users | 1:N | 一个组织下有多个用户 |
| organizations → user_groups | 1:N | 一个组织下有多个用户组 |
| organizations → policies | 1:N | 一个组织下有多个策略 |
| users → devices | 1:N | 一个用户可绑定多个设备 |
| users → password_history | 1:N | 一个用户有多条密码历史 |
| users → user_group_members | 1:N | 一个用户可属于多个用户组 |
| user_groups → user_group_members | 1:N | 一个用户组包含多个成员 |
| notifications → notification_targets | 1:N | 一个通知有多个发布目标 |
| notifications → notification_reads | 1:N | 一个通知有多个阅读记录 |
| notifications → notification_push_log | 1:N | 一个通知有多条推送日志 |
| client_versions → version_targets | 1:N | 一个版本有多个发布目标 |
| policies → policy_targets | 1:N | 一个策略有多个分配目标 |
| licenses → license_allocations | 1:N | 一个授权可分配给多个租户 |
| licenses → license_change_log | 1:N | 一个授权有多条变更记录 |
| organizations → license_allocations | 1:N | 一个租户可有多条授权分配 |

---

## 二、完整SQL建表语句

### 2.1 系统管理相关表

```sql
CREATE DATABASE IF NOT EXISTS autowin_studio
    DEFAULT CHARACTER SET utf8mb4
    DEFAULT COLLATE utf8mb4_unicode_ci;

USE autowin_studio;
```

#### sys_admins — 系统管理员表

```sql
CREATE TABLE sys_admins (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(64) NOT NULL COMMENT '用户名',
    password_hash VARCHAR(64) NOT NULL COMMENT 'MD5(明文+salt)哈希',
    password_salt VARCHAR(32) NOT NULL COMMENT '密码盐值',
    display_name VARCHAR(64) NOT NULL DEFAULT '' COMMENT '显示名称',
    role ENUM('sysadmin','org_admin') NOT NULL DEFAULT 'org_admin' COMMENT '角色',
    org_id BIGINT NOT NULL DEFAULT 0 COMMENT '关联组织ID，0=全局',
    email VARCHAR(128) DEFAULT NULL COMMENT '邮箱',
    phone VARCHAR(20) DEFAULT NULL COMMENT '手机号',
    last_login_at DATETIME DEFAULT NULL COMMENT '最后登录时间',
    last_login_ip VARCHAR(45) DEFAULT NULL COMMENT '最后登录IP',
    password_changed_at DATETIME DEFAULT NULL COMMENT '密码最后修改时间',
    status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1=启用 0=禁用',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_username (username),
    KEY idx_org_id (org_id),
    KEY idx_role (role),
    KEY idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统管理员表';
```

#### paas_admins — PaaS平台管理员表

```sql
CREATE TABLE paas_admins (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(64) NOT NULL COMMENT '用户名',
    password_hash VARCHAR(64) NOT NULL COMMENT 'MD5(明文+salt)哈希',
    password_salt VARCHAR(32) NOT NULL COMMENT '密码盐值',
    display_name VARCHAR(64) NOT NULL DEFAULT '' COMMENT '显示名称',
    role ENUM('paas_admin') NOT NULL DEFAULT 'paas_admin' COMMENT '角色',
    email VARCHAR(128) DEFAULT NULL COMMENT '邮箱',
    phone VARCHAR(20) DEFAULT NULL COMMENT '手机号',
    last_login_at DATETIME DEFAULT NULL COMMENT '最后登录时间',
    last_login_ip VARCHAR(45) DEFAULT NULL COMMENT '最后登录IP',
    password_changed_at DATETIME DEFAULT NULL COMMENT '密码最后修改时间',
    status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1=启用 0=禁用',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_username (username),
    KEY idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='PaaS平台管理员表';
```

#### organizations — 组织架构表

```sql
CREATE TABLE organizations (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    tenant_id BIGINT NOT NULL DEFAULT 0 COMMENT '租户ID，0=平台级',
    name VARCHAR(128) NOT NULL COMMENT '组织名称',
    parent_id BIGINT NOT NULL DEFAULT 0 COMMENT '父组织ID，0=顶级',
    path VARCHAR(512) NOT NULL DEFAULT '' COMMENT '层级路径，如 /1/3/7/',
    depth TINYINT NOT NULL DEFAULT 1 COMMENT '层级深度，1-5',
    sort_order INT NOT NULL DEFAULT 0 COMMENT '排序序号',
    description VARCHAR(512) DEFAULT NULL COMMENT '组织描述',
    status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1=启用 0=禁用',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    KEY idx_tenant_id (tenant_id),
    KEY idx_parent_id (parent_id),
    KEY idx_path (path(255)),
    KEY idx_status (status),
    KEY idx_tenant_status (tenant_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='组织架构表';
```

#### users — 用户表

```sql
CREATE TABLE users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    org_id BIGINT NOT NULL COMMENT '所属组织ID',
    team_id BIGINT NOT NULL DEFAULT 0 COMMENT '所属团队ID',
    username VARCHAR(64) NOT NULL COMMENT '用户名',
    password_hash VARCHAR(64) NOT NULL COMMENT 'MD5(明文+salt)哈希',
    password_salt VARCHAR(32) NOT NULL COMMENT '密码盐值',
    display_name VARCHAR(64) NOT NULL DEFAULT '' COMMENT '显示名称',
    email VARCHAR(128) DEFAULT NULL COMMENT '邮箱',
    phone VARCHAR(20) DEFAULT NULL COMMENT '手机号',
    avatar_url VARCHAR(512) DEFAULT NULL COMMENT '头像URL',
    role ENUM('tenant_admin','operator','viewer') NOT NULL DEFAULT 'operator' COMMENT '角色',
    max_devices TINYINT NOT NULL DEFAULT 3 COMMENT '最大设备数',
    status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1=启用 0=禁用',
    last_login_at DATETIME DEFAULT NULL COMMENT '最后登录时间',
    last_login_ip VARCHAR(45) DEFAULT NULL COMMENT '最后登录IP',
    password_changed_at DATETIME DEFAULT NULL COMMENT '密码最后修改时间',
    password_expires_at DATETIME DEFAULT NULL COMMENT '密码过期时间',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_org_username (org_id, username),
    KEY idx_org_id (org_id),
    KEY idx_team_id (team_id),
    KEY idx_role (role),
    KEY idx_status (status),
    KEY idx_email (email),
    KEY idx_org_status (org_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';
```

#### password_history — 密码历史表

```sql
CREATE TABLE password_history (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_type ENUM('sys_admin','paas_admin','user') NOT NULL COMMENT '用户类型',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    password_hash VARCHAR(64) NOT NULL COMMENT 'MD5(明文+salt)哈希',
    password_salt VARCHAR(32) NOT NULL COMMENT '密码盐值',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY idx_user (user_type, user_id),
    KEY idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='密码历史表';
```

### 2.2 设备管理相关表

```sql
CREATE TABLE devices (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL COMMENT '绑定用户ID',
    org_id BIGINT NOT NULL COMMENT '所属组织ID',
    device_id VARCHAR(128) NOT NULL COMMENT '设备唯一标识（硬件指纹）',
    device_name VARCHAR(128) NOT NULL DEFAULT '' COMMENT '设备名称',
    platform ENUM('windows','ubuntu','macos','ios','android') NOT NULL COMMENT '平台',
    os_version VARCHAR(64) DEFAULT NULL COMMENT '操作系统版本',
    app_version VARCHAR(32) DEFAULT NULL COMMENT '客户端版本',
    cpu_model VARCHAR(128) DEFAULT NULL COMMENT 'CPU型号',
    cpu_usage DECIMAL(5,2) DEFAULT NULL COMMENT 'CPU使用率(%)',
    memory_total BIGINT DEFAULT NULL COMMENT '总内存(字节)',
    memory_used BIGINT DEFAULT NULL COMMENT '已用内存(字节)',
    disk_total BIGINT DEFAULT NULL COMMENT '总磁盘(字节)',
    disk_used BIGINT DEFAULT NULL COMMENT '已用磁盘(字节)',
    ip_address VARCHAR(45) DEFAULT NULL COMMENT 'IP地址',
    mac_address VARCHAR(17) DEFAULT NULL COMMENT 'MAC地址',
    push_token VARCHAR(512) DEFAULT NULL COMMENT 'App推送Token',
    last_heartbeat_at DATETIME DEFAULT NULL COMMENT '最后心跳时间',
    last_login_at DATETIME DEFAULT NULL COMMENT '最后登录时间',
    status ENUM('online','offline','disabled') NOT NULL DEFAULT 'offline' COMMENT '状态',
    bound_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '绑定时间',
    unbound_at DATETIME DEFAULT NULL COMMENT '解绑时间',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_device_id (device_id),
    KEY idx_user_id (user_id),
    KEY idx_org_id (org_id),
    KEY idx_platform (platform),
    KEY idx_status (status),
    KEY idx_last_heartbeat (last_heartbeat_at),
    KEY idx_org_status (org_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='设备表';
```

### 2.3 策略管理相关表

```sql
CREATE TABLE policies (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    org_id BIGINT NOT NULL COMMENT '所属组织ID',
    name VARCHAR(128) NOT NULL COMMENT '策略名称',
    type ENUM('title_bar','wallpaper','shortcut','security','restriction','update','custom') NOT NULL COMMENT '策略类型',
    config JSON NOT NULL COMMENT '策略配置(JSON)',
    description VARCHAR(512) DEFAULT NULL COMMENT '策略描述',
    priority INT NOT NULL DEFAULT 0 COMMENT '优先级，数值越大越优先',
    status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1=启用 0=禁用',
    created_by BIGINT NOT NULL DEFAULT 0 COMMENT '创建人ID',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    KEY idx_org_id (org_id),
    KEY idx_type (type),
    KEY idx_status (status),
    KEY idx_org_type (org_id, type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='策略表';

CREATE TABLE policy_targets (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    policy_id BIGINT NOT NULL COMMENT '策略ID',
    target_type ENUM('org','user','group','device') NOT NULL COMMENT '目标类型',
    target_id BIGINT NOT NULL COMMENT '目标ID',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_policy_target (policy_id, target_type, target_id),
    KEY idx_target (target_type, target_id),
    CONSTRAINT fk_policy_targets_policy FOREIGN KEY (policy_id) REFERENCES policies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='策略分配目标表';
```

### 2.4 通知管理相关表

```sql
CREATE TABLE notifications (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    tenant_id BIGINT NOT NULL DEFAULT 0 COMMENT '租户ID，0=全局通知',
    title VARCHAR(128) NOT NULL COMMENT '通知标题',
    content MEDIUMTEXT NOT NULL COMMENT '富文本内容',
    type ENUM('system','activity','security','maintenance') NOT NULL DEFAULT 'system' COMMENT '通知类型',
    level ENUM('normal','important','urgent') NOT NULL DEFAULT 'normal' COMMENT '通知等级',
    is_pinned TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否置顶：1=是 0=否',
    status ENUM('draft','scheduled','published','revoked','expired') NOT NULL DEFAULT 'draft' COMMENT '状态',
    publish_at DATETIME DEFAULT NULL COMMENT '定时发布时间',
    expire_at DATETIME DEFAULT NULL COMMENT '过期时间',
    created_by BIGINT NOT NULL COMMENT '创建人ID',
    created_by_type ENUM('sys_admin','paas_admin') NOT NULL DEFAULT 'sys_admin' COMMENT '创建人类型',
    published_at DATETIME DEFAULT NULL COMMENT '实际发布时间',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    KEY idx_tenant_status (tenant_id, status),
    KEY idx_publish_at (publish_at),
    KEY idx_status_publish (status, publish_at),
    KEY idx_level (level),
    KEY idx_created_by (created_by)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='通知表';

CREATE TABLE notification_attachments (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    notification_id BIGINT NOT NULL COMMENT '通知ID',
    file_name VARCHAR(256) NOT NULL COMMENT '文件名',
    file_url VARCHAR(512) NOT NULL COMMENT 'MinIO文件URL',
    file_size BIGINT NOT NULL COMMENT '文件大小(字节)',
    file_type VARCHAR(64) NOT NULL COMMENT 'MIME类型',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY idx_notification_id (notification_id),
    CONSTRAINT fk_noti_attach_notification FOREIGN KEY (notification_id) REFERENCES notifications(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='通知附件表';

CREATE TABLE notification_targets (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    notification_id BIGINT NOT NULL COMMENT '通知ID',
    target_type ENUM('all','org','user','group') NOT NULL COMMENT '目标类型',
    target_id BIGINT NOT NULL DEFAULT 0 COMMENT '目标ID，all时为0',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY idx_notification_id (notification_id),
    KEY idx_target (target_type, target_id),
    CONSTRAINT fk_noti_target_notification FOREIGN KEY (notification_id) REFERENCES notifications(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='通知发布目标表';

CREATE TABLE notification_reads (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    notification_id BIGINT NOT NULL COMMENT '通知ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    read_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '阅读时间',
    UNIQUE KEY uk_notification_user (notification_id, user_id),
    KEY idx_user_id (user_id),
    KEY idx_read_at (read_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='通知阅读记录表';

CREATE TABLE notification_push_log (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    notification_id BIGINT NOT NULL COMMENT '通知ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    channel ENUM('wss','apns','fcm','sse','login_pull') NOT NULL COMMENT '推送通道',
    status ENUM('pending','sent','delivered','failed') NOT NULL DEFAULT 'pending' COMMENT '推送状态',
    retry_count TINYINT NOT NULL DEFAULT 0 COMMENT '重试次数',
    error_message VARCHAR(512) DEFAULT NULL COMMENT '错误信息',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    KEY idx_notification_user (notification_id, user_id),
    KEY idx_status (status),
    KEY idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='通知推送日志表';
```

### 2.5 客户端分发相关表

```sql
CREATE TABLE client_versions (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    tenant_id BIGINT NOT NULL DEFAULT 0 COMMENT '租户ID，0=全局',
    version VARCHAR(32) NOT NULL COMMENT '版本号，如 1.3.0',
    platform ENUM('windows','ubuntu','macos') NOT NULL COMMENT '平台',
    file_url VARCHAR(512) NOT NULL COMMENT 'MinIO安装包URL',
    file_size BIGINT NOT NULL COMMENT '文件大小(字节)',
    sha256 VARCHAR(64) NOT NULL COMMENT 'SHA256校验值',
    changelog TEXT NOT NULL COMMENT '更新日志(Markdown)',
    is_force TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否强制更新：1=是 0=否',
    status ENUM('draft','published','offline','deprecated') NOT NULL DEFAULT 'draft' COMMENT '状态',
    grayscale_mode ENUM('all','percentage','user_group') NOT NULL DEFAULT 'all' COMMENT '灰度模式',
    grayscale_percentage TINYINT NOT NULL DEFAULT 100 COMMENT '灰度百分比(0-100)',
    grayscale_status ENUM('pending','rolling','paused','completed','rolled_back') NOT NULL DEFAULT 'pending' COMMENT '灰度状态',
    download_count INT NOT NULL DEFAULT 0 COMMENT '下载次数',
    published_at DATETIME DEFAULT NULL COMMENT '发布时间',
    created_by BIGINT NOT NULL DEFAULT 0 COMMENT '创建人ID',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_version_platform (tenant_id, version, platform),
    KEY idx_tenant_status (tenant_id, status),
    KEY idx_platform (platform),
    KEY idx_published (published_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='客户端版本表';

CREATE TABLE version_targets (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    version_id BIGINT NOT NULL COMMENT '版本ID',
    target_type ENUM('org','user','group') NOT NULL COMMENT '目标类型',
    target_id BIGINT NOT NULL COMMENT '目标ID',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_version_target (version_id, target_type, target_id),
    KEY idx_target (target_type, target_id),
    CONSTRAINT fk_version_targets_version FOREIGN KEY (version_id) REFERENCES client_versions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='版本发布目标表';

CREATE TABLE download_logs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    version_id BIGINT NOT NULL COMMENT '版本ID',
    user_id BIGINT DEFAULT NULL COMMENT '用户ID，匿名下载为NULL',
    ip_address VARCHAR(45) NOT NULL COMMENT '下载IP',
    platform VARCHAR(32) NOT NULL COMMENT '平台',
    user_agent VARCHAR(512) DEFAULT NULL COMMENT 'User-Agent',
    downloaded_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY idx_version_id (version_id),
    KEY idx_ip_address (ip_address),
    KEY idx_downloaded_at (downloaded_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='下载日志表';
```

### 2.6 用户组相关表

```sql
CREATE TABLE user_groups (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    org_id BIGINT NOT NULL COMMENT '所属组织ID',
    name VARCHAR(128) NOT NULL COMMENT '用户组名称',
    type ENUM('static','dynamic') NOT NULL DEFAULT 'static' COMMENT '类型：静态/动态',
    conditions JSON DEFAULT NULL COMMENT '动态组条件(JSON)，静态组为NULL',
    icon VARCHAR(64) DEFAULT NULL COMMENT '图标标识',
    description VARCHAR(512) DEFAULT NULL COMMENT '描述',
    member_count INT NOT NULL DEFAULT 0 COMMENT '成员数量(缓存)',
    last_refreshed_at DATETIME DEFAULT NULL COMMENT '最后刷新时间(动态组)',
    refresh_status ENUM('idle','refreshing','failed') NOT NULL DEFAULT 'idle' COMMENT '刷新状态',
    created_by BIGINT NOT NULL DEFAULT 0 COMMENT '创建人ID',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_org_name (org_id, name),
    KEY idx_org_id (org_id),
    KEY idx_type (type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户组表';

CREATE TABLE user_group_members (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    group_id BIGINT NOT NULL COMMENT '用户组ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    source ENUM('manual','auto') NOT NULL DEFAULT 'manual' COMMENT '来源：手动添加/动态匹配',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_group_user (group_id, user_id),
    KEY idx_user_id (user_id),
    CONSTRAINT fk_group_members_group FOREIGN KEY (group_id) REFERENCES user_groups(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户组成员表';
```

### 2.7 审计日志相关表

```sql
CREATE TABLE audit_logs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL DEFAULT 0 COMMENT '操作人ID',
    user_type ENUM('sys_admin','paas_admin','user','system') NOT NULL DEFAULT 'user' COMMENT '操作人类型',
    username VARCHAR(64) NOT NULL DEFAULT '' COMMENT '操作人用户名',
    action VARCHAR(64) NOT NULL COMMENT '操作类型：create/update/delete/login/logout/import/export',
    resource VARCHAR(64) NOT NULL COMMENT '资源类型：user/device/policy/notification/version/org/group/config',
    resource_id BIGINT NOT NULL DEFAULT 0 COMMENT '资源ID',
    org_id BIGINT NOT NULL DEFAULT 0 COMMENT '所属组织ID',
    detail JSON DEFAULT NULL COMMENT '操作详情(JSON)',
    ip_address VARCHAR(45) NOT NULL DEFAULT '' COMMENT 'IP地址',
    user_agent VARCHAR(512) DEFAULT NULL COMMENT 'User-Agent',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY idx_user (user_type, user_id),
    KEY idx_action (action),
    KEY idx_resource (resource, resource_id),
    KEY idx_org_id (org_id),
    KEY idx_created (created_at),
    KEY idx_org_created (org_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='审计日志表';
```

### 2.8 系统配置表

```sql
CREATE TABLE system_config (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    config_key VARCHAR(128) NOT NULL COMMENT '配置键',
    config_value TEXT NOT NULL COMMENT '配置值',
    config_type ENUM('string','number','boolean','json') NOT NULL DEFAULT 'string' COMMENT '值类型',
    description VARCHAR(512) DEFAULT NULL COMMENT '配置说明',
    is_public TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否公开：1=客户端可见 0=仅服务端',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_config_key (config_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统配置表';

INSERT INTO system_config (config_key, config_value, config_type, description, is_public) VALUES
('max_devices_per_user', '3', 'number', '每用户最大设备数', 1),
('password_min_length', '8', 'number', '密码最小长度', 1),
('password_complexity_regex', '^(?=.*[a-zA-Z])(?=.*[!@#$%^&*()_+\\-=\\[\\]{};\\'\\:\\\"\\\\|,.<>\\/\\?])(?=.*\\d).{8,}$', 'string', '密码复杂度正则', 0),
('password_history_count', '5', 'number', '密码历史检查数量', 0),
('password_expire_days', '90', 'number', '密码有效期(天)', 0),
('device_auto_unbind_days', '90', 'number', '设备自动解绑天数', 0),
('heartbeat_interval_seconds', '30', 'number', '心跳间隔(秒)', 1),
('min_client_version', '1.2.0', 'string', '最低兼容客户端版本', 1),
('min_client_version_windows', '1.2.0', 'string', 'Windows最低兼容版本', 1),
('min_client_version_ubuntu', '1.2.0', 'string', 'Ubuntu最低兼容版本', 1),
('download_require_auth', 'false', 'boolean', '下载页面是否需要登录', 0),
('download_rate_limit_per_minute', '5', 'number', '下载速率限制(次/分钟/IP)', 0),
('audit_retention_days', '180', 'number', '审计日志保留天数', 0),
('audit_archive_enabled', 'true', 'boolean', '是否启用自动归档', 0),
('dynamic_group_refresh_hours', '6', 'number', '动态用户组刷新间隔(小时)', 0),
('dynamic_group_max_conditions', '5', 'number', '动态组最大条件数', 0),
('dynamic_group_max_nesting', '2', 'number', '动态组最大嵌套层数', 0),
('dynamic_group_refresh_timeout_seconds', '30', 'number', '动态组刷新超时(秒)', 0),
('dynamic_group_large_threshold', '1000', 'number', '大规模动态组阈值(人数)', 0),
('notification_max_pinned', '3', 'number', '最大置顶通知数', 0),
('notification_attachment_max_size_mb', '50', 'number', '通知附件最大大小(MB)', 0),
('notification_attachment_max_count', '5', 'number', '通知附件最大数量', 0),
('org_max_depth', '5', 'number', '组织最大深度', 0),
('batch_operation_max_count', '500', 'number', '批量操作上限', 0),
('aes_iv_padding', 'zhaojunjie\\0\\0\\0\\0\\0\\0', 'string', 'AES-256-CBC IV向量(16字节)', 0),
('token_expire_minutes', '120', 'number', 'AccessToken过期时间(分钟)', 0),
('refresh_token_expire_days', '7', 'number', 'RefreshToken过期时间(天)', 0),
('nonce_expire_minutes', '2', 'number', 'Nonce过期时间(分钟)', 0);
```

### 2.9 加密密钥管理表

```sql
CREATE TABLE encryption_keys (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    key_id VARCHAR(64) NOT NULL COMMENT '密钥标识',
    aes_key VARCHAR(128) NOT NULL COMMENT 'AES-256密钥(Base64编码)',
    status ENUM('active','rotated','revoked') NOT NULL DEFAULT 'active' COMMENT '状态',
    rotated_at DATETIME DEFAULT NULL COMMENT '轮换时间',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_key_id (key_id),
    KEY idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='加密密钥管理表';
```

### 2.10 租户配额表

```sql
CREATE TABLE tenant_quotas (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    org_id BIGINT NOT NULL COMMENT '组织ID',
    max_users INT NOT NULL DEFAULT 100 COMMENT '最大用户数',
    max_devices INT NOT NULL DEFAULT 500 COMMENT '最大设备数',
    max_storage_mb INT NOT NULL DEFAULT 10240 COMMENT '最大存储空间(MB)',
    max_api_calls_per_day INT NOT NULL DEFAULT 50000 COMMENT '每日API调用上限',
    current_user_count INT NOT NULL DEFAULT 0 COMMENT '当前用户数',
    current_device_count INT NOT NULL DEFAULT 0 COMMENT '当前设备数',
    current_storage_mb DECIMAL(10,2) NOT NULL DEFAULT 0 COMMENT '当前存储用量(MB)',
    current_api_calls_today INT NOT NULL DEFAULT 0 COMMENT '今日API调用数',
    api_calls_reset_date DATE NOT NULL COMMENT 'API调用计数重置日期',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_org_id (org_id),
    CONSTRAINT fk_quota_org FOREIGN KEY (org_id) REFERENCES organizations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='租户配额表';
```

### 2.11 授权管理表

```sql
CREATE TABLE licenses (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    license_id VARCHAR(64) NOT NULL COMMENT '授权标识(LIC-YYYYMMDD-NNN)',
    machine_code VARCHAR(128) NOT NULL COMMENT '绑定机器码(SHA-256)',
    contact_name VARCHAR(32) NOT NULL COMMENT '联系人姓名',
    contact_phone VARCHAR(20) NOT NULL COMMENT '联系电话',
    max_users INT NOT NULL COMMENT '最大用户数',
    max_devices INT NOT NULL COMMENT '最大设备数',
    allocated_users INT NOT NULL DEFAULT 0 COMMENT '已分配用户数',
    allocated_devices INT NOT NULL DEFAULT 0 COMMENT '已分配设备数',
    valid_from DATE NOT NULL COMMENT '授权开始日期',
    valid_to DATE NOT NULL COMMENT '授权结束日期',
    modules JSON NOT NULL COMMENT '授权功能模块列表',
    status ENUM('active','expiring','expired','revoked') NOT NULL DEFAULT 'active' COMMENT '授权状态',
    file_path VARCHAR(512) DEFAULT NULL COMMENT '授权文件存储路径',
    file_sha256 VARCHAR(64) DEFAULT NULL COMMENT '授权文件SHA256',
    issued_at DATETIME NOT NULL COMMENT '签发时间',
    issued_by VARCHAR(64) NOT NULL DEFAULT 'AutoWin Studio' COMMENT '签发方',
    last_verified_at DATETIME DEFAULT NULL COMMENT '最后验证时间',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_license_id (license_id),
    KEY idx_machine_code (machine_code),
    KEY idx_status (status),
    KEY idx_valid_to (valid_to)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='授权管理表';
```

### 2.12 授权额度分配表

```sql
CREATE TABLE license_allocations (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    license_id BIGINT NOT NULL COMMENT '授权ID',
    org_id BIGINT NOT NULL COMMENT '租户组织ID',
    allocated_users INT NOT NULL COMMENT '分配用户数',
    allocated_devices INT NOT NULL COMMENT '分配设备数',
    allocated_modules JSON NOT NULL COMMENT '分配功能模块列表',
    valid_to DATE NOT NULL COMMENT '分配有效期截止',
    status ENUM('active','over_quota','module_restricted','revoked') NOT NULL DEFAULT 'active' COMMENT '分配状态',
    created_by BIGINT NOT NULL COMMENT '分配操作人ID',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_license_org (license_id, org_id),
    KEY idx_org_id (org_id),
    KEY idx_status (status),
    CONSTRAINT fk_alloc_license FOREIGN KEY (license_id) REFERENCES licenses(id) ON DELETE CASCADE,
    CONSTRAINT fk_alloc_org FOREIGN KEY (org_id) REFERENCES organizations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='授权额度分配表';
```

### 2.13 授权变更日志表

```sql
CREATE TABLE license_change_log (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    license_id BIGINT NOT NULL COMMENT '授权ID',
    change_type ENUM('upload','renew','expand','module_change','revoke','verify') NOT NULL COMMENT '变更类型',
    old_value JSON DEFAULT NULL COMMENT '变更前值',
    new_value JSON DEFAULT NULL COMMENT '变更后值',
    changed_by BIGINT NOT NULL COMMENT '操作人ID',
    changed_by_type ENUM('sysadmin','paas_admin') NOT NULL COMMENT '操作人类型',
    remark VARCHAR(512) DEFAULT NULL COMMENT '备注',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY idx_license_id (license_id),
    KEY idx_change_type (change_type),
    KEY idx_created_at (created_at),
    CONSTRAINT fk_changelog_license FOREIGN KEY (license_id) REFERENCES licenses(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='授权变更日志表';
```

### 2.14 用户导入任务表

```sql
CREATE TABLE import_tasks (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    task_id VARCHAR(64) NOT NULL COMMENT '任务标识(UUID)',
    file_name VARCHAR(256) NOT NULL COMMENT '原始文件名',
    file_path VARCHAR(512) DEFAULT NULL COMMENT '服务器存储路径',
    total_rows INT NOT NULL DEFAULT 0 COMMENT '总行数',
    success_count INT NOT NULL DEFAULT 0 COMMENT '成功导入数',
    fail_count INT NOT NULL DEFAULT 0 COMMENT '失败数',
    skip_count INT NOT NULL DEFAULT 0 COMMENT '跳过数(重复)',
    status ENUM('pending','parsing','validating','importing','completed','failed') NOT NULL DEFAULT 'pending' COMMENT '任务状态',
    error_file_path VARCHAR(512) DEFAULT NULL COMMENT '错误报告文件路径',
    error_summary JSON DEFAULT NULL COMMENT '错误摘要',
    created_by BIGINT NOT NULL COMMENT '操作人ID',
    created_by_type ENUM('sysadmin','org_admin','paas_admin') NOT NULL COMMENT '操作人类型',
    org_id BIGINT NOT NULL COMMENT '所属组织ID',
    started_at DATETIME DEFAULT NULL COMMENT '开始处理时间',
    completed_at DATETIME DEFAULT NULL COMMENT '完成时间',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_task_id (task_id),
    KEY idx_status (status),
    KEY idx_org_id (org_id),
    KEY idx_created_by (created_by),
    KEY idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户导入任务表';
```

### 2.15 用户登录日志表

```sql
CREATE TABLE login_logs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(64) NOT NULL COMMENT '登录用户名',
    user_type ENUM('sysadmin','admin','paas_admin','operator') NOT NULL COMMENT '用户类型',
    display_name VARCHAR(64) DEFAULT NULL COMMENT '显示名称',
    device_name VARCHAR(128) DEFAULT NULL COMMENT '设备名称/浏览器标识',
    login_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '登录尝试时间',
    logout_time DATETIME DEFAULT NULL COMMENT '登出时间',
    ip_address VARCHAR(45) NOT NULL COMMENT '登录来源IP(支持IPv6)',
    client_version VARCHAR(32) DEFAULT NULL COMMENT '客户端版本号',
    browser_info VARCHAR(256) DEFAULT NULL COMMENT '浏览器信息(User-Agent摘要)',
    login_result ENUM('success','failed_password','failed_locked','failed_license','failed_quota') NOT NULL DEFAULT 'success' COMMENT '登录结果',
    failure_reason VARCHAR(256) DEFAULT NULL COMMENT '失败原因详情',
    session_id VARCHAR(64) DEFAULT NULL COMMENT '会话标识',
    org_id BIGINT DEFAULT NULL COMMENT '所属组织ID',
    port VARCHAR(10) NOT NULL COMMENT '登录端口: 8681/8081',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY idx_username (username),
    KEY idx_user_type (user_type),
    KEY idx_login_result (login_result),
    KEY idx_ip_address (ip_address),
    KEY idx_login_time (login_time),
    KEY idx_port (port),
    KEY idx_org_id (org_id),
    KEY idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户登录日志表';
```

### 2.16 管理操作日志表

```sql
CREATE TABLE operation_logs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    operator_id BIGINT NOT NULL COMMENT '操作人ID',
    operator_name VARCHAR(64) NOT NULL COMMENT '操作人用户名',
    operator_type ENUM('sysadmin','admin','paas_admin') NOT NULL COMMENT '操作人类型',
    action VARCHAR(64) NOT NULL COMMENT '操作类型(create/update/delete/login/logout/import/export/upload/revoke/allocate/reset_password/config_change/deploy)',
    module VARCHAR(64) NOT NULL COMMENT '操作模块(user/role/org/policy/device/license/import/system/config)',
    target_type VARCHAR(32) DEFAULT NULL COMMENT '操作对象类型',
    target_id BIGINT DEFAULT NULL COMMENT '操作对象ID',
    target_name VARCHAR(128) DEFAULT NULL COMMENT '操作对象名称',
    detail TEXT DEFAULT NULL COMMENT '操作详细内容(JSON格式)',
    old_value JSON DEFAULT NULL COMMENT '变更前值',
    new_value JSON DEFAULT NULL COMMENT '变更后值',
    ip_address VARCHAR(45) NOT NULL COMMENT '操作来源IP',
    user_agent VARCHAR(512) DEFAULT NULL COMMENT '浏览器/User-Agent',
    result ENUM('success','failed','partial') NOT NULL DEFAULT 'success' COMMENT '操作结果',
    error_message VARCHAR(512) DEFAULT NULL COMMENT '失败原因',
    duration_ms INT DEFAULT NULL COMMENT '操作耗时(毫秒)',
    org_id BIGINT DEFAULT NULL COMMENT '所属组织ID',
    port VARCHAR(10) NOT NULL COMMENT '操作来源端口: 8681/8081',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY idx_operator_id (operator_id),
    KEY idx_operator_name (operator_name),
    KEY idx_action (action),
    KEY idx_module (module),
    KEY idx_result (result),
    KEY idx_created_at (created_at),
    KEY idx_org_id (org_id),
    KEY idx_port (port)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='管理操作日志表';
```

---

## 三、核心业务场景SQL查询语句

### 3.1 用户认证相关

```sql
SELECT id, username, password_hash, password_salt, role, org_id, status,
       password_changed_at, password_expires_at
FROM users
WHERE org_id = ? AND username = ? AND status = 1;
```

```sql
SELECT id, username, password_hash, password_salt, role, status,
       password_changed_at
FROM sys_admins
WHERE username = ? AND status = 1;
```

### 3.2 用户设备数检查

```sql
SELECT COUNT(*) AS device_count
FROM devices
WHERE user_id = ? AND status != 'disabled';
```

### 3.3 组织树查询

```sql
SELECT id, name, parent_id, path, depth, status
FROM organizations
WHERE tenant_id = ?
ORDER BY path;
```

```sql
SELECT id, name, parent_id, path, depth
FROM organizations
WHERE path LIKE CONCAT((SELECT path FROM organizations WHERE id = ?), '%')
ORDER BY path;
```

### 3.4 用户权限查询（含用户组）

```sql
SELECT p.id, p.name, p.type, p.config, p.priority
FROM policies p
INNER JOIN policy_targets pt ON p.id = pt.policy_id
LEFT JOIN user_group_members ugm ON pt.target_type = 'group' AND pt.target_id = ugm.group_id
WHERE p.status = 1
  AND p.org_id = ?
  AND (
    (pt.target_type = 'org' AND pt.target_id = ?)
    OR (pt.target_type = 'user' AND pt.target_id = ?)
    OR (pt.target_type = 'group' AND ugm.user_id = ?)
    OR (pt.target_type = 'device' AND pt.target_id IN (SELECT id FROM devices WHERE user_id = ?))
  )
ORDER BY p.priority DESC;
```

### 3.5 通知列表查询（客户端）

```sql
SELECT n.id, n.title, n.type, n.level, n.is_pinned, n.publish_at,
       nr.read_at IS NOT NULL AS is_read
FROM notifications n
INNER JOIN notification_targets nt ON n.id = nt.notification_id
LEFT JOIN notification_reads nr ON n.id = nr.notification_id AND nr.user_id = ?
WHERE n.status = 'published'
  AND (n.expire_at IS NULL OR n.expire_at > NOW())
  AND (
    (nt.target_type = 'all')
    OR (nt.target_type = 'org' AND nt.target_id = ?)
    OR (nt.target_type = 'user' AND nt.target_id = ?)
    OR (nt.target_type = 'group' AND nt.target_id IN (
        SELECT group_id FROM user_group_members WHERE user_id = ?
    ))
  )
GROUP BY n.id
ORDER BY n.is_pinned DESC, n.publish_at DESC
LIMIT ? OFFSET ?;
```

### 3.6 未读通知数量

```sql
SELECT COUNT(DISTINCT n.id) AS unread_count
FROM notifications n
INNER JOIN notification_targets nt ON n.id = nt.notification_id
LEFT JOIN notification_reads nr ON n.id = nr.notification_id AND nr.user_id = ?
WHERE n.status = 'published'
  AND (n.expire_at IS NULL OR n.expire_at > NOW())
  AND nr.id IS NULL
  AND (
    (nt.target_type = 'all')
    OR (nt.target_type = 'org' AND nt.target_id = ?)
    OR (nt.target_type = 'user' AND nt.target_id = ?)
    OR (nt.target_type = 'group' AND nt.target_id IN (
        SELECT group_id FROM user_group_members WHERE user_id = ?
    ))
  );
```

### 3.7 通知阅读统计

```sql
SELECT
    n.id, n.title, n.level, n.publish_at,
    COUNT(DISTINCT nr.user_id) AS read_count,
    COUNT(DISTINCT nt_target.target_count) AS total_target_count
FROM notifications n
LEFT JOIN notification_reads nr ON n.id = nr.notification_id
LEFT JOIN (
    SELECT notification_id, COUNT(DISTINCT target_id) AS target_count
    FROM notification_targets
    GROUP BY notification_id
) nt_target ON n.id = nt_target.notification_id
WHERE n.id = ?
GROUP BY n.id;
```

### 3.8 客户端更新检查

```sql
SELECT cv.id, cv.version, cv.platform, cv.file_url, cv.file_size,
       cv.sha256, cv.changelog, cv.is_force,
       cv.grayscale_mode, cv.grayscale_percentage
FROM client_versions cv
WHERE cv.tenant_id = ?
  AND cv.platform = ?
  AND cv.status = 'published'
  AND cv.version > ?
ORDER BY cv.created_at DESC
LIMIT 1;
```

### 3.9 灰度命中检查

```sql
SELECT CASE
    WHEN cv.grayscale_mode = 'all' THEN 1
    WHEN cv.grayscale_mode = 'percentage' THEN (MOD(?, 100) < cv.grayscale_percentage)
    WHEN cv.grayscale_mode = 'user_group' THEN EXISTS (
        SELECT 1 FROM version_targets vt
        INNER JOIN user_group_members ugm ON vt.target_type = 'group' AND vt.target_id = ugm.group_id
        WHERE vt.version_id = cv.id AND ugm.user_id = ?
    )
    ELSE 0
END AS hit_grayscale
FROM client_versions cv
WHERE cv.id = ?;
```

### 3.10 设备在线统计

```sql
SELECT
    o.id AS org_id, o.name AS org_name,
    COUNT(d.id) AS total_devices,
    SUM(CASE WHEN d.status = 'online' THEN 1 ELSE 0 END) AS online_devices,
    SUM(CASE WHEN d.status = 'offline' THEN 1 ELSE 0 END) AS offline_devices
FROM organizations o
LEFT JOIN devices d ON o.id = d.org_id
WHERE o.tenant_id = ? AND o.status = 1
GROUP BY o.id, o.name
ORDER BY o.path;
```

### 3.11 动态用户组成员刷新

```sql
INSERT INTO user_group_members (group_id, user_id, source)
SELECT ?, u.id, 'auto'
FROM users u
WHERE u.org_id = ?
  AND u.status = 1
  AND u.role = 'operator'
  AND u.id NOT IN (
      SELECT user_id FROM user_group_members WHERE group_id = ?
  )
ON DUPLICATE KEY UPDATE source = 'auto';
```

### 3.12 审计日志查询

```sql
SELECT al.id, al.user_type, al.username, al.action, al.resource,
       al.resource_id, al.org_id, al.detail, al.ip_address, al.created_at
FROM audit_logs al
WHERE al.org_id = ?
  AND (? IS NULL OR al.action = ?)
  AND (? IS NULL OR al.resource = ?)
  AND (? IS NULL OR al.user_type = ?)
  AND al.created_at BETWEEN ? AND ?
ORDER BY al.created_at DESC
LIMIT ? OFFSET ?;
```

### 3.13 租户配额使用统计

```sql
SELECT
    o.id, o.name,
    tq.max_users, tq.current_user_count,
    tq.max_devices, tq.current_device_count,
    tq.max_storage_mb, tq.current_storage_mb,
    tq.max_api_calls_per_day, tq.current_api_calls_today
FROM organizations o
INNER JOIN tenant_quotas tq ON o.id = tq.org_id
WHERE o.tenant_id = ? AND o.status = 1
ORDER BY o.path;
```

### 3.14 密码历史检查

```sql
SELECT password_hash, password_salt
FROM password_history
WHERE user_type = ? AND user_id = ?
ORDER BY created_at DESC
LIMIT 5;
```

### 3.15 下载统计

```sql
SELECT
    cv.version, cv.platform,
    COUNT(dl.id) AS download_count,
    COUNT(DISTINCT dl.ip_address) AS unique_ip_count,
    DATE(dl.downloaded_at) AS download_date
FROM client_versions cv
LEFT JOIN download_logs dl ON cv.id = dl.version_id
WHERE cv.tenant_id = ?
  AND dl.downloaded_at BETWEEN ? AND ?
GROUP BY cv.id, DATE(dl.downloaded_at)
ORDER BY cv.created_at DESC, download_date;
```

### 3.16 授权信息查询

```sql
SELECT id, license_id, machine_code, contact_name, contact_phone,
       max_users, max_devices, allocated_users, allocated_devices,
       valid_from, valid_to, modules, status,
       issued_at, issued_by, last_verified_at
FROM licenses
WHERE status IN ('active', 'expiring')
ORDER BY valid_to ASC;
```

### 3.17 授权额度分配与剩余查询

```sql
SELECT
    l.id, l.license_id, l.max_users, l.max_devices,
    l.allocated_users, l.allocated_devices,
    l.max_users - l.allocated_users AS remaining_users,
    l.max_devices - l.allocated_devices AS remaining_devices,
    l.valid_from, l.valid_to, l.modules, l.status,
    COUNT(la.id) AS allocation_count
FROM licenses l
LEFT JOIN license_allocations la ON l.id = la.license_id AND la.status = 'active'
WHERE l.status IN ('active', 'expiring')
GROUP BY l.id
ORDER BY l.valid_to ASC;
```

### 3.18 租户授权分配详情

```sql
SELECT
    la.id, la.allocated_users, la.allocated_devices,
    la.allocated_modules, la.valid_to, la.status,
    o.name AS org_name,
    l.license_id, l.max_users, l.max_devices
FROM license_allocations la
INNER JOIN organizations o ON la.org_id = o.id
INNER JOIN licenses l ON la.license_id = l.id
WHERE l.id = ? AND la.status = 'active'
ORDER BY o.name;
```

### 3.19 授权到期预警查询

```sql
SELECT id, license_id, contact_name, contact_phone,
       max_users, max_devices, valid_to,
       DATEDIFF(valid_to, CURDATE()) AS days_remaining
FROM licenses
WHERE status = 'active'
  AND valid_to BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 30 DAY)
ORDER BY days_remaining ASC;
```

### 3.20 导入任务进度查询

```sql
SELECT task_id, file_name, total_rows, success_count, fail_count,
       skip_count, status, error_summary,
       started_at, completed_at, created_at
FROM import_tasks
WHERE task_id = ?;
```

### 3.21 导入任务历史查询

```sql
SELECT task_id, file_name, total_rows, success_count, fail_count,
       skip_count, status, created_by, created_at, completed_at
FROM import_tasks
WHERE org_id = ?
  AND created_by = ?
ORDER BY created_at DESC
LIMIT 20;
```

### 3.22 登录日志查询（分页+筛选）

```sql
SELECT id, username, user_type, display_name, device_name,
       login_time, logout_time, ip_address, client_version,
       browser_info, login_result, failure_reason, port
FROM login_logs
WHERE (? IS NULL OR login_time BETWEEN ? AND ?)
  AND (? IS NULL OR user_type = ?)
  AND (? IS NULL OR login_result = ?)
  AND (? IS NULL OR username LIKE CONCAT('%', ?, '%'))
  AND (? IS NULL OR ip_address = ?)
ORDER BY login_time DESC
LIMIT ? OFFSET ?;
```

### 3.23 登录日志统计

```sql
SELECT
    COUNT(*) AS total_logins,
    SUM(CASE WHEN login_result = 'success' THEN 1 ELSE 0 END) AS success_count,
    SUM(CASE WHEN login_result != 'success' THEN 1 ELSE 0 END) AS failed_count,
    COUNT(DISTINCT username) AS unique_users,
    COUNT(DISTINCT ip_address) AS unique_ips
FROM login_logs
WHERE DATE(login_time) = CURDATE();
```

### 3.24 登录异常IP检测

```sql
SELECT ip_address, COUNT(*) AS fail_count,
       MAX(login_time) AS last_attempt
FROM login_logs
WHERE login_result != 'success'
  AND login_time > DATE_SUB(NOW(), INTERVAL 1 HOUR)
GROUP BY ip_address
HAVING fail_count >= 5
ORDER BY fail_count DESC;
```

### 3.25 操作日志查询（分页+筛选）

```sql
SELECT id, operator_name, operator_type, action, module,
       target_name, result, duration_ms, ip_address, port, created_at
FROM operation_logs
WHERE (? IS NULL OR created_at BETWEEN ? AND ?)
  AND (? IS NULL OR operator_name = ?)
  AND (? IS NULL OR module = ?)
  AND (? IS NULL OR action = ?)
  AND (? IS NULL OR result = ?)
ORDER BY created_at DESC
LIMIT ? OFFSET ?;
```

### 3.26 操作日志今日统计

```sql
SELECT
    COUNT(*) AS total_ops,
    SUM(CASE WHEN result = 'success' THEN 1 ELSE 0 END) AS success_ops,
    SUM(CASE WHEN result != 'success' THEN 1 ELSE 0 END) AS failed_ops,
    AVG(duration_ms) AS avg_duration_ms,
    COUNT(DISTINCT operator_name) AS active_operators
FROM operation_logs
WHERE DATE(created_at) = CURDATE();
```

---

## 四、数据库性能优化策略

### 4.1 索引优化

| 表 | 索引 | 类型 | 说明 |
|----|------|------|------|
| audit_logs | `idx_org_created` | 联合索引 | 覆盖审计日志按组织+时间查询 |
| devices | `idx_org_status` | 联合索引 | 覆盖设备列表按组织+状态查询 |
| users | `uk_org_username` | 唯一索引 | 组织内用户名唯一 |
| notifications | `idx_status_publish` | 联合索引 | 覆盖定时发布查询 |
| notification_reads | `uk_notification_user` | 唯一索引 | 防重复阅读记录 |
| client_versions | `uk_version_platform` | 唯一索引 | 版本+平台唯一 |
| licenses | `uk_license_id` | 唯一索引 | 授权标识唯一 |
| licenses | `idx_valid_to` | 普通索引 | 到期预警查询 |
| license_allocations | `uk_license_org` | 唯一索引 | 授权+租户唯一 |
| import_tasks | `uk_task_id` | 唯一索引 | 任务标识唯一 |
| login_logs | `idx_login_time` | 普通索引 | 登录日志按时间查询 |
| login_logs | `idx_ip_result` | 联合索引 | IP+结果异常检测 |
| operation_logs | `idx_created_at` | 普通索引 | 操作日志按时间查询 |
| operation_logs | `idx_operator_action` | 联合索引 | 操作人+操作类型查询 |

### 4.2 查询优化建议

| 优化项 | 说明 |
|--------|------|
| 避免 SELECT * | 只查询需要的字段，减少网络传输和内存占用 |
| 分页查询使用覆盖索引 | `SELECT id FROM ... LIMIT N OFFSET M` 再回表查详情 |
| 大表查询加时间范围 | 审计日志/下载日志必须带时间范围条件 |
| 批量INSERT替代循环INSERT | 用户组/策略分配使用批量INSERT |
| 使用EXPLAIN分析慢查询 | 开启慢查询日志，阈值1秒 |
| JSON字段查询优化 | 策略config字段仅存储，查询时在应用层解析 |

### 4.3 分表策略

| 表 | 策略 | 说明 |
|----|------|------|
| audit_logs | 按月分表 | `audit_logs_202605`，归档后删除 |
| download_logs | 按月分表 | `download_logs_202605`，保留6个月 |
| notification_push_log | 按月分表 | `notification_push_log_202605`，保留3个月 |

### 4.4 缓存策略

| 数据 | 缓存方式 | TTL | 说明 |
|------|---------|-----|------|
| 用户认证信息 | Redis Hash | 与Token同步 | 减少登录时数据库查询 |
| 设备在线状态 | Redis Hash | 90秒(心跳3倍) | TTL自动过期 |
| 策略配置 | Redis String | 5分钟 | 策略变更时主动刷新 |
| 系统配置 | Redis Hash | 10分钟 | 配置变更时主动刷新 |
| AES加密密钥 | Redis String | 与key状态同步 | 减少密钥查询 |
| 灰度用户集合 | Redis Set | 与版本同步 | 快速判断灰度命中 |
| Token黑名单 | Redis String | Token剩余有效期 | 自动过期清理 |
| Nonce去重 | Redis String | 2分钟 | 防重放攻击 |
| 授权信息 | Redis Hash | 1小时 | 减少授权验证时数据库查询 |
| 授权分配额度 | Redis Hash | 5分钟 | 额度分配时实时查询 |
| 导入任务进度 | Redis String | 24小时 | 异步导入进度查询 |
| 登录日志统计 | Redis Hash | 5分钟 | 今日登录统计面板 |
| 操作日志统计 | Redis Hash | 5分钟 | 今日操作统计面板 |
| 异常IP列表 | Redis Set | 1小时 | 登录异常IP快速检测 |

---

## 五、数据备份与恢复策略

### 5.1 备份策略

| 备份类型 | 频率 | 保留周期 | 存储位置 | 说明 |
|---------|------|---------|---------|------|
| 全量备份 | 每日 02:00 | 30天 | MinIO + 异地 | mysqldump --single-transaction |
| 增量备份 | 每小时 | 7天 | 本地 | MySQL Binlog |
| 配置备份 | 每次变更 | 永久 | Git | Flyway迁移脚本版本控制 |
| MinIO备份 | 每日 03:00 | 30天 | 异地存储 | mc mirror 同步 |

### 5.2 备份脚本

```bash
#!/bin/bash
# deploy/backup/mysql-backup.sh

BACKUP_DIR="/data/backups/mysql"
DATE=$(date +%Y%m%d_%H%M%S)
RETENTION_DAYS=30

mkdir -p $BACKUP_DIR

mysqldump -h ${MYSQL_HOST} -u ${MYSQL_USER} -p${MYSQL_PASSWORD} \
    --single-transaction \
    --routines \
    --triggers \
    --events \
    --set-gtid-purged=OFF \
    autowin_studio | gzip > ${BACKUP_DIR}/autowin_studio_${DATE}.sql.gz

find $BACKUP_DIR -name "*.sql.gz" -mtime +${RETENTION_DAYS} -delete

echo "Backup completed: autowin_studio_${DATE}.sql.gz"
```

### 5.3 恢复流程

```
1. 停止应用服务
   docker compose stop autowin-app

2. 恢复全量备份
   gunzip < autowin_studio_20260528_020000.sql.gz | mysql -h ${MYSQL_HOST} -u root -p

3. 恢复增量备份（如需恢复到某个时间点）
   mysqlbinlog --start-datetime="2026-05-28 02:00:00" \
               --stop-datetime="2026-05-28 10:30:00" \
               /var/lib/mysql/mysql-bin.000123 | mysql -h ${MYSQL_HOST} -u root -p

4. 验证数据完整性
   mysqlcheck -h ${MYSQL_HOST} -u root -p --check autowin_studio

5. 启动应用服务
   docker compose start autowin-app

6. 验证服务正常
   curl http://localhost:8680/api/health
```

### 5.4 灾难恢复RTO/RPO

| 指标 | 目标值 | 说明 |
|------|--------|------|
| RTO (恢复时间目标) | 4小时 | 从灾难发生到服务恢复 |
| RPO (恢复点目标) | 1小时 | 最大可接受数据丢失 |
| 备份验证 | 每月1次 | 定期恢复测试 |

---

*文档版本: 1.1.0 | 编写日期: 2026-06-01 | 新增 V7(插件系统)/V8(代理路由)/V9(告警静默) 迁移脚本*
