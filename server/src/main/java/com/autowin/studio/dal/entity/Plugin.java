package com.autowin.studio.dal.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("plugins")
public class Plugin {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String pluginId;
    private String name;
    private String version;
    private String description;
    private String author;
    private String entry;
    private String icon;
    private String permissions;
    private String minAppVersion;
    private String category;
    private String status;
    private String config;
    private String storageData;
    private LocalDateTime installedAt;
    private LocalDateTime enabledAt;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
