CREATE TABLE IF NOT EXISTS `alert_silences` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(128) NOT NULL COMMENT '静默规则名称',
    `org_id` BIGINT COMMENT '组织ID，NULL表示全局',
    `rule_id` BIGINT COMMENT '告警规则ID，NULL表示匹配所有规则',
    `metric_type` VARCHAR(64) COMMENT '指标类型过滤',
    `severity` VARCHAR(32) COMMENT '级别过滤',
    `device_id` VARCHAR(128) COMMENT '设备ID过滤',
    `reason` TEXT COMMENT '静默原因',
    `starts_at` DATETIME NOT NULL COMMENT '静默开始时间',
    `ends_at` DATETIME NOT NULL COMMENT '静默结束时间',
    `created_by` BIGINT COMMENT '创建人ID',
    `status` VARCHAR(32) NOT NULL DEFAULT 'active' COMMENT 'active/expired/cancelled',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    KEY `idx_org_status` (`org_id`, `status`),
    KEY `idx_time_range` (`starts_at`, `ends_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='告警静默规则表';
