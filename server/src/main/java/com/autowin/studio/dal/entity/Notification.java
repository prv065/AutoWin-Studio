package com.autowin.studio.dal.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("notifications")
public class Notification {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long tenantId;
    private String title;
    private String content;
    private String richContent;
    private String coverImage;
    private String attachmentUrl;
    private String type;
    private String level;
    private String scopeType;
    private String scopeIds;
    private String targetClient;
    private Integer isPinned;
    private Integer readCount;
    private String status;
    private LocalDateTime publishAt;
    private LocalDateTime expireAt;
    private Long createdBy;
    private String createdByType;
    private LocalDateTime publishedAt;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
