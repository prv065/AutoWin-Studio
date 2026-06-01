package com.autowin.studio.dal.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("alert_rules")
public class AlertRule {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long orgId;
    private String name;
    private String description;
    private String metricType;
    private String conditionOperator;
    private BigDecimal threshold;
    private Integer durationSeconds;
    private String severity;
    private String notifyChannels;
    private String webhookUrl;
    private Integer enabled;
    private Integer cooldownSeconds;
    private Long createdBy;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
