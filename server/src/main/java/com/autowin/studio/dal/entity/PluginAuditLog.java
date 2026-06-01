package com.autowin.studio.dal.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("plugin_audit_log")
public class PluginAuditLog {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String pluginId;
    private String action;
    private String detail;
    private Long operatorId;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
