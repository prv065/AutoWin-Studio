-- ========================================
-- AutoWin Studio v1.3 - Initial Schema
-- ========================================

CREATE DATABASE IF NOT EXISTS autowin_studio
    DEFAULT CHARACTER SET utf8mb4
    DEFAULT COLLATE utf8mb4_unicode_ci;

USE autowin_studio;

-- sys_admins
CREATE TABLE IF NOT EXISTS sys_admins (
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

-- paas_admins
CREATE TABLE IF NOT EXISTS paas_admins (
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

-- organizations
CREATE TABLE IF NOT EXISTS organizations (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    tenant_id BIGINT NOT NULL DEFAULT 0 COMMENT '租户ID，0=平台级',
    name VARCHAR(128) NOT NULL COMMENT '组织名称',
    parent_id BIGINT NOT NULL DEFAULT 0 COMMENT '父组织ID，0=顶级',
    path VARCHAR(512) NOT NULL DEFAULT '' COMMENT '层级路径',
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

-- users
CREATE TABLE IF NOT EXISTS users (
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

-- password_history
CREATE TABLE IF NOT EXISTS password_history (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_type ENUM('sys_admin','paas_admin','user') NOT NULL COMMENT '用户类型',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    password_hash VARCHAR(64) NOT NULL COMMENT 'MD5(明文+salt)哈希',
    password_salt VARCHAR(32) NOT NULL COMMENT '密码盐值',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY idx_user (user_type, user_id),
    KEY idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='密码历史表';

-- devices
CREATE TABLE IF NOT EXISTS devices (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL COMMENT '绑定用户ID',
    org_id BIGINT NOT NULL COMMENT '所属组织ID',
    device_id VARCHAR(128) NOT NULL COMMENT '设备唯一标识',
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

-- policies
CREATE TABLE IF NOT EXISTS policies (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    org_id BIGINT NOT NULL COMMENT '所属组织ID',
    name VARCHAR(128) NOT NULL COMMENT '策略名称',
    type ENUM('title_bar','wallpaper','shortcut','security','restriction','update','custom') NOT NULL COMMENT '策略类型',
    config JSON NOT NULL COMMENT '策略配置(JSON)',
    description VARCHAR(512) DEFAULT NULL COMMENT '策略描述',
    priority INT NOT NULL DEFAULT 0 COMMENT '优先级',
    status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1=启用 0=禁用',
    created_by BIGINT NOT NULL DEFAULT 0 COMMENT '创建人ID',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    KEY idx_org_id (org_id),
    KEY idx_type (type),
    KEY idx_status (status),
    KEY idx_org_type (org_id, type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='策略表';

-- policy_targets
CREATE TABLE IF NOT EXISTS policy_targets (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    policy_id BIGINT NOT NULL COMMENT '策略ID',
    target_type ENUM('org','user','group','device') NOT NULL COMMENT '目标类型',
    target_id BIGINT NOT NULL COMMENT '目标ID',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_policy_target (policy_id, target_type, target_id),
    KEY idx_target (target_type, target_id),
    CONSTRAINT fk_policy_targets_policy FOREIGN KEY (policy_id) REFERENCES policies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='策略分配目标表';

-- user_groups
CREATE TABLE IF NOT EXISTS user_groups (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    org_id BIGINT NOT NULL COMMENT '所属组织ID',
    name VARCHAR(128) NOT NULL COMMENT '用户组名称',
    type ENUM('static','dynamic') NOT NULL DEFAULT 'static' COMMENT '类型',
    conditions JSON DEFAULT NULL COMMENT '动态组条件(JSON)',
    icon VARCHAR(64) DEFAULT NULL COMMENT '图标标识',
    description VARCHAR(512) DEFAULT NULL COMMENT '描述',
    member_count INT NOT NULL DEFAULT 0 COMMENT '成员数量(缓存)',
    last_refreshed_at DATETIME DEFAULT NULL COMMENT '最后刷新时间',
    refresh_status ENUM('idle','refreshing','failed') NOT NULL DEFAULT 'idle' COMMENT '刷新状态',
    created_by BIGINT NOT NULL DEFAULT 0 COMMENT '创建人ID',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_org_name (org_id, name),
    KEY idx_org_id (org_id),
    KEY idx_type (type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户组表';

-- user_group_members
CREATE TABLE IF NOT EXISTS user_group_members (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    group_id BIGINT NOT NULL COMMENT '用户组ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    source ENUM('manual','auto') NOT NULL DEFAULT 'manual' COMMENT '来源',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_group_user (group_id, user_id),
    KEY idx_user_id (user_id),
    CONSTRAINT fk_group_members_group FOREIGN KEY (group_id) REFERENCES user_groups(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户组成员表';

-- notifications
CREATE TABLE IF NOT EXISTS notifications (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    tenant_id BIGINT NOT NULL DEFAULT 0 COMMENT '租户ID',
    title VARCHAR(128) NOT NULL COMMENT '通知标题',
    content MEDIUMTEXT NOT NULL COMMENT '富文本内容',
    type ENUM('system','activity','security','maintenance') NOT NULL DEFAULT 'system' COMMENT '通知类型',
    level ENUM('normal','important','urgent') NOT NULL DEFAULT 'normal' COMMENT '通知等级',
    is_pinned TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否置顶',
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

-- notification_targets
CREATE TABLE IF NOT EXISTS notification_targets (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    notification_id BIGINT NOT NULL COMMENT '通知ID',
    target_type ENUM('all','org','user','group') NOT NULL COMMENT '目标类型',
    target_id BIGINT NOT NULL DEFAULT 0 COMMENT '目标ID',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY idx_notification_id (notification_id),
    KEY idx_target (target_type, target_id),
    CONSTRAINT fk_noti_target_notification FOREIGN KEY (notification_id) REFERENCES notifications(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='通知发布目标表';

-- notification_reads
CREATE TABLE IF NOT EXISTS notification_reads (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    notification_id BIGINT NOT NULL COMMENT '通知ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    read_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '阅读时间',
    UNIQUE KEY uk_notification_user (notification_id, user_id),
    KEY idx_user_id (user_id),
    KEY idx_read_at (read_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='通知阅读记录表';

-- notification_push_log
CREATE TABLE IF NOT EXISTS notification_push_log (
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

-- client_versions
CREATE TABLE IF NOT EXISTS client_versions (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    tenant_id BIGINT NOT NULL DEFAULT 0 COMMENT '租户ID',
    version VARCHAR(32) NOT NULL COMMENT '版本号',
    platform ENUM('windows','ubuntu','macos') NOT NULL COMMENT '平台',
    file_url VARCHAR(512) NOT NULL COMMENT 'MinIO安装包URL',
    file_size BIGINT NOT NULL COMMENT '文件大小(字节)',
    sha256 VARCHAR(64) NOT NULL COMMENT 'SHA256校验值',
    changelog TEXT NOT NULL COMMENT '更新日志',
    is_force TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否强制更新',
    status ENUM('draft','published','offline','deprecated') NOT NULL DEFAULT 'draft' COMMENT '状态',
    grayscale_mode ENUM('all','percentage','user_group') NOT NULL DEFAULT 'all' COMMENT '灰度模式',
    grayscale_percentage TINYINT NOT NULL DEFAULT 100 COMMENT '灰度百分比',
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

-- version_targets
CREATE TABLE IF NOT EXISTS version_targets (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    version_id BIGINT NOT NULL COMMENT '版本ID',
    target_type ENUM('org','user','group') NOT NULL COMMENT '目标类型',
    target_id BIGINT NOT NULL COMMENT '目标ID',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_version_target (version_id, target_type, target_id),
    KEY idx_target (target_type, target_id),
    CONSTRAINT fk_version_targets_version FOREIGN KEY (version_id) REFERENCES client_versions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='版本发布目标表';

-- download_logs
CREATE TABLE IF NOT EXISTS download_logs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    version_id BIGINT NOT NULL COMMENT '版本ID',
    user_id BIGINT DEFAULT NULL COMMENT '用户ID',
    ip_address VARCHAR(45) NOT NULL COMMENT '下载IP',
    platform VARCHAR(32) NOT NULL COMMENT '平台',
    user_agent VARCHAR(512) DEFAULT NULL COMMENT 'User-Agent',
    downloaded_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY idx_version_id (version_id),
    KEY idx_ip_address (ip_address),
    KEY idx_downloaded_at (downloaded_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='下载日志表';

-- audit_logs
CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL DEFAULT 0 COMMENT '操作人ID',
    user_type ENUM('sys_admin','paas_admin','user','system') NOT NULL DEFAULT 'user' COMMENT '操作人类型',
    username VARCHAR(64) NOT NULL DEFAULT '' COMMENT '操作人用户名',
    action VARCHAR(64) NOT NULL COMMENT '操作类型',
    resource VARCHAR(64) NOT NULL COMMENT '资源类型',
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

-- system_config
CREATE TABLE IF NOT EXISTS system_config (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    config_key VARCHAR(128) NOT NULL COMMENT '配置键',
    config_value TEXT NOT NULL COMMENT '配置值',
    config_type ENUM('string','number','boolean','json') NOT NULL DEFAULT 'string' COMMENT '值类型',
    description VARCHAR(512) DEFAULT NULL COMMENT '配置说明',
    is_public TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否公开',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_config_key (config_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统配置表';

-- encryption_keys
CREATE TABLE IF NOT EXISTS encryption_keys (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    key_id VARCHAR(64) NOT NULL COMMENT '密钥标识',
    aes_key VARCHAR(128) NOT NULL COMMENT 'AES-256密钥(Base64)',
    status ENUM('active','rotated','revoked') NOT NULL DEFAULT 'active' COMMENT '状态',
    rotated_at DATETIME DEFAULT NULL COMMENT '轮换时间',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_key_id (key_id),
    KEY idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='加密密钥管理表';

-- tenant_quotas
CREATE TABLE IF NOT EXISTS tenant_quotas (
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

-- licenses
CREATE TABLE IF NOT EXISTS licenses (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    license_id VARCHAR(64) NOT NULL COMMENT '授权标识',
    machine_code VARCHAR(128) NOT NULL COMMENT '绑定机器码',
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

-- license_allocations
CREATE TABLE IF NOT EXISTS license_allocations (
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

-- license_change_log
CREATE TABLE IF NOT EXISTS license_change_log (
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

-- import_tasks
CREATE TABLE IF NOT EXISTS import_tasks (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    task_id VARCHAR(64) NOT NULL COMMENT '任务标识(UUID)',
    file_name VARCHAR(256) NOT NULL COMMENT '原始文件名',
    file_path VARCHAR(512) DEFAULT NULL COMMENT '服务器存储路径',
    total_rows INT NOT NULL DEFAULT 0 COMMENT '总行数',
    success_count INT NOT NULL DEFAULT 0 COMMENT '成功导入数',
    fail_count INT NOT NULL DEFAULT 0 COMMENT '失败数',
    skip_count INT NOT NULL DEFAULT 0 COMMENT '跳过数',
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

-- login_logs
CREATE TABLE IF NOT EXISTS login_logs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(64) NOT NULL COMMENT '登录用户名',
    user_type ENUM('sysadmin','admin','paas_admin','operator') NOT NULL COMMENT '用户类型',
    display_name VARCHAR(64) DEFAULT NULL COMMENT '显示名称',
    device_name VARCHAR(128) DEFAULT NULL COMMENT '设备名称',
    login_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '登录尝试时间',
    logout_time DATETIME DEFAULT NULL COMMENT '登出时间',
    ip_address VARCHAR(45) NOT NULL COMMENT '登录来源IP',
    client_version VARCHAR(32) DEFAULT NULL COMMENT '客户端版本号',
    browser_info VARCHAR(256) DEFAULT NULL COMMENT '浏览器信息',
    login_result ENUM('success','failed_password','failed_locked','failed_license','failed_quota') NOT NULL DEFAULT 'success' COMMENT '登录结果',
    failure_reason VARCHAR(256) DEFAULT NULL COMMENT '失败原因详情',
    session_id VARCHAR(64) DEFAULT NULL COMMENT '会话标识',
    org_id BIGINT DEFAULT NULL COMMENT '所属组织ID',
    port VARCHAR(10) NOT NULL COMMENT '登录端口',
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

-- operation_logs
CREATE TABLE IF NOT EXISTS operation_logs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    operator_id BIGINT NOT NULL COMMENT '操作人ID',
    operator_name VARCHAR(64) NOT NULL COMMENT '操作人用户名',
    operator_type ENUM('sysadmin','admin','paas_admin') NOT NULL COMMENT '操作人类型',
    action VARCHAR(64) NOT NULL COMMENT '操作类型',
    module VARCHAR(64) NOT NULL COMMENT '操作模块',
    target_type VARCHAR(32) DEFAULT NULL COMMENT '操作对象类型',
    target_id BIGINT DEFAULT NULL COMMENT '操作对象ID',
    target_name VARCHAR(128) DEFAULT NULL COMMENT '操作对象名称',
    detail TEXT DEFAULT NULL COMMENT '操作详细内容(JSON)',
    old_value JSON DEFAULT NULL COMMENT '变更前值',
    new_value JSON DEFAULT NULL COMMENT '变更后值',
    ip_address VARCHAR(45) NOT NULL COMMENT '操作来源IP',
    user_agent VARCHAR(512) DEFAULT NULL COMMENT '浏览器/User-Agent',
    result ENUM('success','failed','partial') NOT NULL DEFAULT 'success' COMMENT '操作结果',
    error_message VARCHAR(512) DEFAULT NULL COMMENT '失败原因',
    duration_ms INT DEFAULT NULL COMMENT '操作耗时(毫秒)',
    org_id BIGINT DEFAULT NULL COMMENT '所属组织ID',
    port VARCHAR(10) NOT NULL COMMENT '操作来源端口',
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
