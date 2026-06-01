package com.autowin.studio.dal.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("user_groups")
public class UserGroup {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long orgId;
    private String name;
    private String type;
    private String conditions;
    private String icon;
    private String description;
    private Integer memberCount;
    private LocalDateTime lastRefreshedAt;
    private String refreshStatus;
    private Long createdBy;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
