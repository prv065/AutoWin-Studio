package com.autowin.studio.dal.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("plugin_webhooks")
public class PluginWebhook {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String pluginId;
    private String eventName;
    private String handler;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
