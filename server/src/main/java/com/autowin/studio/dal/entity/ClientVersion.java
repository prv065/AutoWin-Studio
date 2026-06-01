package com.autowin.studio.dal.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("client_versions")
public class ClientVersion {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long tenantId;
    private String version;
    private String platform;
    private String fileUrl;
    private Long fileSize;
    private String sha256;
    private String changelog;
    private Integer isForce;
    private String status;
    private String grayscaleMode;
    private Integer grayscalePercentage;
    private String grayscaleStatus;
    private Integer downloadCount;
    private LocalDateTime publishedAt;
    private Long createdBy;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
