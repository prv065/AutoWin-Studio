package com.autowin.studio.dal.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("alert_silences")
public class AlertSilence {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String name;
    private Long orgId;
    private Long ruleId;
    private String metricType;
    private String severity;
    private String deviceId;
    private String reason;
    private LocalDateTime startsAt;
    private LocalDateTime endsAt;
    private Long createdBy;
    private String status;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
