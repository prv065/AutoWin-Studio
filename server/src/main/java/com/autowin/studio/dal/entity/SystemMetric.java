package com.autowin.studio.dal.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("system_metrics")
public class SystemMetric {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String metricName;
    private BigDecimal metricValue;
    private String tags;
    private String source;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime collectedAt;
}
