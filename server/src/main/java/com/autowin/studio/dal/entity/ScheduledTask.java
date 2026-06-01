package com.autowin.studio.dal.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("scheduled_tasks")
public class ScheduledTask {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String taskName;
    private String taskGroup;
    private String taskClass;
    private String cronExpression;
    private String description;
    private String status;
    private LocalDateTime lastExecutedAt;
    private String lastExecutionResult;
    private LocalDateTime nextExecuteAt;
    private Integer failureCount;
    private Long createdBy;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
