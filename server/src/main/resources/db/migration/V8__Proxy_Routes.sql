CREATE TABLE IF NOT EXISTS `proxy_routes` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(128) NOT NULL COMMENT '路由名称',
    `match_pattern` VARCHAR(256) NOT NULL COMMENT '匹配路径，如 /api/proxy/grafana/*',
    `target_url` VARCHAR(512) NOT NULL COMMENT '目标地址，如 http://grafana:3000',
    `strip_prefix` TINYINT NOT NULL DEFAULT 1 COMMENT '是否去除匹配前缀',
    `auth_mode` VARCHAR(32) NOT NULL DEFAULT 'passthrough' COMMENT 'passthrough/override/none',
    `extra_headers` JSON COMMENT '额外请求头',
    `timeout_seconds` INT DEFAULT 30 COMMENT '超时时间',
    `retry_count` INT DEFAULT 0 COMMENT '重试次数',
    `enabled` TINYINT NOT NULL DEFAULT 1 COMMENT '是否启用',
    `created_by` BIGINT COMMENT '创建人ID',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY `uk_match_pattern` (`match_pattern`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='代理路由配置表';
