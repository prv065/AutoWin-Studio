-- ========================================
-- AutoWin Studio v1.3 - Phase 7 Schema
-- Monitoring & Alert System
-- ========================================

-- alert_rules: 告警规则表
CREATE TABLE IF NOT EXISTS alert_rules (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    org_id BIGINT DEFAULT NULL COMMENT '所属组织ID',
    name VARCHAR(128) NOT NULL COMMENT '规则名称',
    description TEXT COMMENT '规则描述',
    metric_type VARCHAR(64) NOT NULL COMMENT '指标类型: cpu/memory/disk/network/device_offline/login_fail/custom',
    condition_operator VARCHAR(16) NOT NULL DEFAULT 'gt' COMMENT '比较运算符: gt/gte/lt/lte/eq/neq',
    threshold DECIMAL(16,4) NOT NULL COMMENT '阈值',
    duration_seconds INT UNSIGNED NOT NULL DEFAULT 60 COMMENT '持续时间(秒)',
    severity VARCHAR(16) NOT NULL DEFAULT 'warning' COMMENT '严重级别: info/warning/critical/fatal',
    notify_channels VARCHAR(256) NOT NULL DEFAULT 'websocket' COMMENT '通知渠道: websocket/email/sms/webhook(逗号分隔)',
    webhook_url VARCHAR(512) DEFAULT NULL COMMENT 'Webhook回调URL',
    enabled TINYINT NOT NULL DEFAULT 1 COMMENT '1=启用 0=禁用',
    cooldown_seconds INT UNSIGNED NOT NULL DEFAULT 300 COMMENT '告警冷却时间(秒)',
    created_by BIGINT DEFAULT NULL COMMENT '创建人',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    KEY idx_org_id (org_id),
    KEY idx_metric_type (metric_type),
    KEY idx_enabled (enabled)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='告警规则表';

-- alert_records: 告警记录表
CREATE TABLE IF NOT EXISTS alert_records (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    rule_id BIGINT NOT NULL COMMENT '规则ID',
    org_id BIGINT DEFAULT NULL COMMENT '组织ID',
    rule_name VARCHAR(128) NOT NULL COMMENT '规则名称(快照)',
    metric_type VARCHAR(64) NOT NULL COMMENT '指标类型',
    severity VARCHAR(16) NOT NULL COMMENT '严重级别',
    trigger_value DECIMAL(16,4) NOT NULL COMMENT '触发值',
    threshold_value DECIMAL(16,4) NOT NULL COMMENT '阈值',
    device_id VARCHAR(128) DEFAULT NULL COMMENT '关联设备ID',
    user_id BIGINT DEFAULT NULL COMMENT '关联用户ID',
    message TEXT COMMENT '告警消息',
    status VARCHAR(16) NOT NULL DEFAULT 'firing' COMMENT '状态: firing/acknowledged/resolved',
    fired_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '触发时间',
    acknowledged_at DATETIME DEFAULT NULL COMMENT '确认时间',
    acknowledged_by BIGINT DEFAULT NULL COMMENT '确认人',
    resolved_at DATETIME DEFAULT NULL COMMENT '恢复时间',
    notify_status VARCHAR(32) DEFAULT 'pending' COMMENT '通知状态: pending/sent/failed',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY idx_rule_id (rule_id),
    KEY idx_org_id (org_id),
    KEY idx_status (status),
    KEY idx_fired_at (fired_at),
    KEY idx_severity (severity)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='告警记录表';

-- system_metrics: 系统指标采集表
CREATE TABLE IF NOT EXISTS system_metrics (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    metric_name VARCHAR(64) NOT NULL COMMENT '指标名称',
    metric_value DECIMAL(16,4) NOT NULL COMMENT '指标值',
    tags VARCHAR(512) DEFAULT NULL COMMENT '标签(JSON格式)',
    source VARCHAR(128) DEFAULT NULL COMMENT '数据来源',
    collected_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '采集时间',
    KEY idx_metric_name (metric_name),
    KEY idx_collected_at (collected_at),
    KEY idx_source (source)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统指标采集表';
