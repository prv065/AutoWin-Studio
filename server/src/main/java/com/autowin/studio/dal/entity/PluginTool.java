package com.autowin.studio.dal.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("plugin_tools")
public class PluginTool {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String pluginId;
    private String toolId;
    private String toolName;
    private String toolIcon;
    private String toolCategory;
    private Integer toolOrder;
    private String handler;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
