package com.autowin.studio.dal.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("policies")
public class Policy {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long orgId;
    private String name;
    private String type;
    private String config;
    private String description;
    private Integer priority;
    private String status;
    private Integer version;
    private Integer keepAlive;
    private Integer heartbeatInterval;
    private Integer maxOfflineMinutes;
    private Integer policyRefreshInterval;
    private Long createdBy;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
