package com.autowin.studio.dal.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("alert_records")
public class AlertRecord {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long ruleId;
    private Long orgId;
    private String ruleName;
    private String metricType;
    private String severity;
    private BigDecimal triggerValue;
    private BigDecimal thresholdValue;
    private String deviceId;
    private Long userId;
    private String message;
    private String status;
    private LocalDateTime firedAt;
    private LocalDateTime acknowledgedAt;
    private Long acknowledgedBy;
    private LocalDateTime resolvedAt;
    private String notifyStatus;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
