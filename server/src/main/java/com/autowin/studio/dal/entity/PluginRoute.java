package com.autowin.studio.dal.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("plugin_routes")
public class PluginRoute {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String pluginId;
    private String routePath;
    private String routeMethod;
    private String handler;
    private Integer authRequired;
    private Integer rateLimit;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
