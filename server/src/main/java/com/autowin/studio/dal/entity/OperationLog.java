package com.autowin.studio.dal.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("operation_logs")
public class OperationLog {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long operatorId;
    private String operatorName;
    private String operatorType;
    private String action;
    private String module;
    private String targetType;
    private Long targetId;
    private String targetName;
    private String detail;
    private String oldValue;
    private String newValue;
    private String ipAddress;
    private String userAgent;
    private String result;
    private String errorMessage;
    private Integer durationMs;
    private Long orgId;
    private String port;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
