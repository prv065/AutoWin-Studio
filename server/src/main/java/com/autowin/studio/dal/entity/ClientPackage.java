package com.autowin.studio.dal.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("client_packages")
public class ClientPackage {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String version;
    private String platform;
    private String channel;
    private String fileUrl;
    private Long fileSize;
    private String fileHash;
    private String releaseNotes;
    private Integer isForceUpdate;
    private String minVersion;
    private String status;
    private Integer downloadCount;
    private LocalDateTime publishedAt;
    private Long orgId;
    private Long createdBy;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
