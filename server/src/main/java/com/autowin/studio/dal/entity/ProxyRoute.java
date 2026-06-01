package com.autowin.studio.dal.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("proxy_routes")
public class ProxyRoute {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String name;
    private String matchPattern;
    private String targetUrl;
    private Integer stripPrefix;
    private String authMode;
    private String extraHeaders;
    private Integer timeoutSeconds;
    private Integer retryCount;
    private Integer enabled;
    private Long createdBy;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
