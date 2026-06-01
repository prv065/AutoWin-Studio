package com.autowin.studio.dal.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("import_tasks")
public class ImportTask {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String taskId;
    private String fileName;
    private String filePath;
    private Integer totalRows;
    private Integer successCount;
    private Integer failCount;
    private Integer skipCount;
    private String status;
    private String errorFilePath;
    private String errorSummary;
    private Long createdBy;
    private String createdByType;
    private Long orgId;
    private LocalDateTime startedAt;
    private LocalDateTime completedAt;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
