CREATE TABLE IF NOT EXISTS `plugins` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `plugin_id` VARCHAR(128) NOT NULL COMMENT '插件唯一标识，如 com.example.nettools-advanced',
    `name` VARCHAR(128) NOT NULL COMMENT '插件名称',
    `version` VARCHAR(32) NOT NULL COMMENT '插件版本',
    `description` TEXT COMMENT '插件描述',
    `author` VARCHAR(128) COMMENT '作者',
    `entry` VARCHAR(256) NOT NULL DEFAULT 'index.js' COMMENT '入口文件',
    `icon` VARCHAR(256) COMMENT '图标文件',
    `permissions` JSON COMMENT '权限声明',
    `min_app_version` VARCHAR(32) COMMENT '最低应用版本',
    `category` VARCHAR(64) COMMENT '分类',
    `status` VARCHAR(32) NOT NULL DEFAULT 'installed' COMMENT 'installed/enabled/disabled',
    `config` JSON COMMENT '插件配置',
    `storage_data` JSON COMMENT '插件存储数据',
    `installed_at` DATETIME COMMENT '安装时间',
    `enabled_at` DATETIME COMMENT '启用时间',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY `uk_plugin_id` (`plugin_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='插件表';

CREATE TABLE IF NOT EXISTS `plugin_routes` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `plugin_id` VARCHAR(128) NOT NULL COMMENT '插件ID',
    `route_path` VARCHAR(256) NOT NULL COMMENT '路由路径',
    `route_method` VARCHAR(16) NOT NULL DEFAULT 'GET' COMMENT 'HTTP方法',
    `handler` VARCHAR(256) NOT NULL COMMENT '处理函数',
    `auth_required` TINYINT NOT NULL DEFAULT 1 COMMENT '是否需要认证',
    `rate_limit` INT DEFAULT 60 COMMENT '限流 RPM',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY `uk_plugin_route` (`plugin_id`, `route_path`, `route_method`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='插件路由表';

CREATE TABLE IF NOT EXISTS `plugin_tools` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `plugin_id` VARCHAR(128) NOT NULL COMMENT '插件ID',
    `tool_id` VARCHAR(128) NOT NULL COMMENT '工具ID',
    `tool_name` VARCHAR(128) NOT NULL COMMENT '工具名称',
    `tool_icon` VARCHAR(64) COMMENT '工具图标',
    `tool_category` VARCHAR(64) COMMENT '工具分类',
    `tool_order` INT DEFAULT 0 COMMENT '排序',
    `handler` VARCHAR(256) NOT NULL COMMENT '处理函数',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY `uk_plugin_tool` (`plugin_id`, `tool_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='插件工具表';

CREATE TABLE IF NOT EXISTS `plugin_webhooks` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `plugin_id` VARCHAR(128) NOT NULL COMMENT '插件ID',
    `event_name` VARCHAR(128) NOT NULL COMMENT '事件名称',
    `handler` VARCHAR(256) NOT NULL COMMENT '处理函数',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY `uk_plugin_webhook` (`plugin_id`, `event_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='插件Webhook表';

CREATE TABLE IF NOT EXISTS `plugin_audit_log` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `plugin_id` VARCHAR(128) NOT NULL COMMENT '插件ID',
    `action` VARCHAR(64) NOT NULL COMMENT '操作类型',
    `detail` TEXT COMMENT '操作详情',
    `operator_id` BIGINT COMMENT '操作人ID',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    KEY `idx_plugin_id` (`plugin_id`),
    KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='插件审计日志表';
