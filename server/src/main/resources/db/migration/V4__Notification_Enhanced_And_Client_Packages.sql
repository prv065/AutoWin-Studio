-- ========================================
-- AutoWin Studio v1.3 - Phase 4 Schema
-- Enhanced Notification System
-- ========================================

-- notification_reads: 通知阅读记录表
CREATE TABLE IF NOT EXISTS notification_reads (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    notification_id BIGINT NOT NULL COMMENT '通知ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    user_type VARCHAR(32) NOT NULL DEFAULT 'user' COMMENT '用户类型',
    read_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '阅读时间',
    UNIQUE KEY uk_notification_user (notification_id, user_id, user_type),
    KEY idx_notification_id (notification_id),
    KEY idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='通知阅读记录表';

-- Add rich content and scope columns to notifications
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS rich_content TEXT COMMENT '富文本内容(HTML)' AFTER content;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS scope_type VARCHAR(32) DEFAULT 'all' COMMENT '发布范围: all/org/user' AFTER level;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS scope_ids TEXT COMMENT '范围ID列表(逗号分隔)' AFTER scope_type;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS cover_image VARCHAR(512) DEFAULT NULL COMMENT '封面图片URL' AFTER rich_content;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS attachment_url VARCHAR(512) DEFAULT NULL COMMENT '附件URL' AFTER cover_image;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS read_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '阅读次数' AFTER is_pinned;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS target_client VARCHAR(32) DEFAULT 'all' COMMENT '目标客户端: all/admin/client' AFTER scope_ids;

-- client_packages: 客户端安装包表
CREATE TABLE IF NOT EXISTS client_packages (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    version VARCHAR(32) NOT NULL COMMENT '版本号',
    platform VARCHAR(32) NOT NULL COMMENT '平台: windows/mac/linux',
    channel VARCHAR(32) NOT NULL DEFAULT 'stable' COMMENT '渠道: stable/beta/alpha',
    file_url VARCHAR(512) NOT NULL COMMENT '文件下载URL',
    file_size BIGINT NOT NULL DEFAULT 0 COMMENT '文件大小(字节)',
    file_hash VARCHAR(128) DEFAULT NULL COMMENT '文件SHA256哈希',
    release_notes TEXT COMMENT '发布说明',
    is_force_update TINYINT NOT NULL DEFAULT 0 COMMENT '是否强制更新',
    min_version VARCHAR(32) DEFAULT NULL COMMENT '最低兼容版本',
    status VARCHAR(32) NOT NULL DEFAULT 'draft' COMMENT '状态: draft/published/disabled',
    download_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '下载次数',
    published_at DATETIME DEFAULT NULL COMMENT '发布时间',
    org_id BIGINT DEFAULT NULL COMMENT '所属组织ID(null=全局)',
    created_by BIGINT DEFAULT NULL COMMENT '创建人',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    KEY idx_platform_channel (platform, channel),
    KEY idx_status (status),
    KEY idx_version (version)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='客户端安装包表';
