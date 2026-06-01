-- ========================================
-- AutoWin Studio v1.3 - Phase 10 Schema
-- File Storage, System Config, Scheduled Tasks
-- ========================================

-- file_storage: 文件存储记录表
CREATE TABLE IF NOT EXISTS file_storage (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    file_name VARCHAR(256) NOT NULL COMMENT '原始文件名',
    file_path VARCHAR(512) NOT NULL COMMENT '存储路径',
    file_url VARCHAR(512) NOT NULL COMMENT '访问URL',
    file_size BIGINT NOT NULL DEFAULT 0 COMMENT '文件大小(字节)',
    file_type VARCHAR(64) DEFAULT NULL COMMENT 'MIME类型',
    file_hash VARCHAR(128) DEFAULT NULL COMMENT 'SHA256哈希',
    bucket VARCHAR(64) DEFAULT 'default' COMMENT '存储桶',
    category VARCHAR(64) DEFAULT 'general' COMMENT '分类: general/avatar/attachment/client_package/license',
    org_id BIGINT DEFAULT NULL COMMENT '所属组织',
    uploaded_by BIGINT DEFAULT NULL COMMENT '上传者',
    is_public TINYINT NOT NULL DEFAULT 0 COMMENT '1=公开 0=私有',
    download_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '下载次数',
    expires_at DATETIME DEFAULT NULL COMMENT '过期时间',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY idx_bucket (bucket),
    KEY idx_category (category),
    KEY idx_org_id (org_id),
    KEY idx_uploaded_by (uploaded_by)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='文件存储记录表';

-- system_configs: 系统配置表
CREATE TABLE IF NOT EXISTS system_configs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    config_key VARCHAR(128) NOT NULL COMMENT '配置键',
    config_value TEXT NOT NULL COMMENT '配置值',
    value_type VARCHAR(32) NOT NULL DEFAULT 'string' COMMENT '值类型: string/number/boolean/json',
    description VARCHAR(512) DEFAULT NULL COMMENT '配置说明',
    category VARCHAR(64) NOT NULL DEFAULT 'general' COMMENT '分类: general/security/email/storage/license',
    is_public TINYINT NOT NULL DEFAULT 0 COMMENT '1=公开可读 0=仅管理员',
    is_readonly TINYINT NOT NULL DEFAULT 0 COMMENT '1=只读 0=可修改',
    updated_by BIGINT DEFAULT NULL COMMENT '最后修改人',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_config_key (config_key),
    KEY idx_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统配置表';

-- scheduled_tasks: 定时任务表
CREATE TABLE IF NOT EXISTS scheduled_tasks (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    task_name VARCHAR(128) NOT NULL COMMENT '任务名称',
    task_group VARCHAR(64) NOT NULL DEFAULT 'default' COMMENT '任务组',
    task_class VARCHAR(256) NOT NULL COMMENT '任务执行类',
    cron_expression VARCHAR(64) NOT NULL COMMENT 'Cron表达式',
    description TEXT COMMENT '任务描述',
    status VARCHAR(16) NOT NULL DEFAULT 'stopped' COMMENT '状态: running/stopped/paused',
    last_executed_at DATETIME DEFAULT NULL COMMENT '最后执行时间',
    last_execution_result TEXT DEFAULT NULL COMMENT '最后执行结果',
    next_execute_at DATETIME DEFAULT NULL COMMENT '下次执行时间',
    failure_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '连续失败次数',
    created_by BIGINT DEFAULT NULL COMMENT '创建人',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_task_name_group (task_name, task_group),
    KEY idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='定时任务表';

-- Insert default system configs
INSERT IGNORE INTO system_configs (config_key, config_value, value_type, description, category, is_public) VALUES
('system.name', 'AutoWin Studio', 'string', '系统名称', 'general', 1),
('system.version', '1.3.0', 'string', '系统版本', 'general', 1),
('system.logo_url', '', 'string', '系统Logo URL', 'general', 1),
('auth.max_login_attempts', '5', 'number', '最大登录尝试次数', 'security', 0),
('auth.lock_duration_minutes', '15', 'number', '账号锁定时长(分钟)', 'security', 0),
('auth.jwt_access_token_ttl', '3600', 'number', 'Access Token有效期(秒)', 'security', 0),
('auth.jwt_refresh_token_ttl', '604800', 'number', 'Refresh Token有效期(秒)', 'security', 0),
('auth.max_concurrent_devices', '3', 'number', '最大并发设备数', 'security', 0),
('device.auto_unbind_days', '90', 'number', '设备自动解绑天数', 'general', 0),
('device.heartbeat_timeout_minutes', '10', 'number', '设备心跳超时(分钟)', 'general', 0),
('storage.max_file_size_mb', '500', 'number', '最大上传文件大小(MB)', 'storage', 1),
('storage.allowed_types', 'jpg,jpeg,png,gif,pdf,doc,docx,xls,xlsx,zip,rar,exe,msi,dmg,pkg,deb', 'string', '允许上传的文件类型', 'storage', 1);
