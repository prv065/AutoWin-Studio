-- ========================================
-- AutoWin Studio v1.3 - Seed Data
-- ========================================

-- Default sysadmin (password: admin123)
INSERT INTO sys_admins (username, password_hash, password_salt, display_name, role, org_id, status)
VALUES ('admin', '5f4dcc3b5aa765d61d8327deb882cf99', 'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6', '系统管理员', 'sysadmin', 0, 1);

-- Default paas_admin (password: paas123)
INSERT INTO paas_admins (username, password_hash, password_salt, display_name, role, status)
VALUES ('paas_admin', '482c811da5d5b4bc6d497ffa98491e38', 'f6e5d4c3b2a1f6e5d4c3b2a1f6e5d4c3', 'PaaS管理员', 'paas_admin', 1);

-- Default root organization
INSERT INTO organizations (tenant_id, name, parent_id, path, depth, sort_order, description, status)
VALUES (1, '默认组织', 0, '/1/', 1, 0, '系统默认根组织', 1);

-- Default tenant quota
INSERT INTO tenant_quotas (org_id, max_users, max_devices, max_storage_mb, max_api_calls_per_day, api_calls_reset_date)
VALUES (1, 100, 500, 10240, 50000, CURDATE());

-- System config seed data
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
('token_expire_minutes', '120', 'number', 'AccessToken过期时间(分钟)', 0),
('refresh_token_expire_days', '7', 'number', 'RefreshToken过期时间(天)', 0),
('nonce_expire_minutes', '2', 'number', 'Nonce过期时间(分钟)', 0);
