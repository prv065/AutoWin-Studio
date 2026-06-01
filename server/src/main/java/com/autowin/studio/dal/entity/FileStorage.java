package com.autowin.studio.dal.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("file_storage")
public class FileStorage {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String fileName;
    private String filePath;
    private String fileUrl;
    private Long fileSize;
    private String fileType;
    private String fileHash;
    private String bucket;
    private String category;
    private Long orgId;
    private Long uploadedBy;
    private Integer isPublic;
    private Integer downloadCount;
    private LocalDateTime expiresAt;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
