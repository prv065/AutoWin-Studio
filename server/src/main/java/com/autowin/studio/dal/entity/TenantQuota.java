package com.autowin.studio.dal.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("tenant_quotas")
public class TenantQuota {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long orgId;
    private Integer maxUsers;
    private Integer maxDevices;
    private Integer maxStorageMb;
    private Integer maxApiCallsPerDay;
    private Integer currentUserCount;
    private Integer currentDeviceCount;
    private BigDecimal currentStorageMb;
    private Integer currentApiCallsToday;
    private LocalDate apiCallsResetDate;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
