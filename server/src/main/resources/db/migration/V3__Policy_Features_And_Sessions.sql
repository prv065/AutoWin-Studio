-- ========================================
-- AutoWin Studio v1.3 - Phase 2 Schema
-- Strategy-Feature Association + Policy Versioning
-- ========================================

-- policy_features: 策略-功能关联表
CREATE TABLE IF NOT EXISTS policy_features (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    policy_id BIGINT NOT NULL COMMENT '策略ID',
    feature_id VARCHAR(64) NOT NULL COMMENT '功能标识，如 nettools.ping',
    feature_name VARCHAR(128) NOT NULL COMMENT '功能显示名称',
    enabled TINYINT NOT NULL DEFAULT 1 COMMENT '1=启用 0=禁用',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_policy_feature (policy_id, feature_id),
    KEY idx_policy_id (policy_id),
    CONSTRAINT fk_pf_policy FOREIGN KEY (policy_id) REFERENCES policies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='策略-功能关联表';

-- Add version column to policies if not exists
ALTER TABLE policies ADD COLUMN IF NOT EXISTS version INT UNSIGNED NOT NULL DEFAULT 1 COMMENT '策略版本号，每次修改自增' AFTER status;
ALTER TABLE policies ADD COLUMN IF NOT EXISTS keep_alive TINYINT NOT NULL DEFAULT 1 COMMENT '1=启用长连接 0=不启用' AFTER version;
ALTER TABLE policies ADD COLUMN IF NOT EXISTS heartbeat_interval INT UNSIGNED NOT NULL DEFAULT 30 COMMENT '心跳间隔(秒)' AFTER keep_alive;
ALTER TABLE policies ADD COLUMN IF NOT EXISTS max_offline_minutes INT UNSIGNED NOT NULL DEFAULT 60 COMMENT '最大离线时间(分钟)' AFTER heartbeat_interval;
ALTER TABLE policies ADD COLUMN IF NOT EXISTS policy_refresh_interval INT UNSIGNED NOT NULL DEFAULT 300 COMMENT '策略刷新间隔(秒)' AFTER max_offline_minutes;

-- device_sessions: 设备会话表
CREATE TABLE IF NOT EXISTS device_sessions (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL COMMENT '用户ID',
    device_id VARCHAR(128) NOT NULL COMMENT '设备ID',
    session_token VARCHAR(512) NOT NULL COMMENT '会话Token',
    ip_address VARCHAR(45) DEFAULT NULL COMMENT '登录IP',
    user_agent VARCHAR(512) DEFAULT NULL COMMENT 'User-Agent',
    connected_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '连接时间',
    last_active_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '最后活跃时间',
    is_online TINYINT NOT NULL DEFAULT 1 COMMENT '1=在线 0=离线',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY idx_user_id (user_id),
    KEY idx_device_id (device_id),
    KEY idx_is_online (is_online),
    KEY idx_last_active (last_active_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='设备会话表';

-- Insert default feature catalog
INSERT IGNORE INTO policy_features (policy_id, feature_id, feature_name, enabled) VALUES
(1, 'nettools.ping', 'Ping 工具', 1),
(1, 'nettools.traceroute', 'Traceroute', 1),
(1, 'nettools.dns', 'DNS 查询', 1),
(1, 'nettools.whois', 'WHOIS 查询', 1),
(1, 'nettools.portscan', '端口扫描', 1),
(1, 'nettools.speedtest', '速度测试', 1),
(1, 'testtools.password', '密码生成器', 1),
(1, 'testtools.base64', 'Base64 编解码', 1),
(1, 'testtools.timestamp', '时间戳转换', 1),
(1, 'testtools.url', 'URL 编解码', 1),
(1, 'monitor.dashboard', '监控仪表盘', 1),
(1, 'monitor.alert', '告警管理', 1),
(1, 'system.logs', '日志中心', 1),
(1, 'system.routes', '路由管理', 1);
