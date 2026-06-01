package com.autowin.studio.dal.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("license_allocations")
public class LicenseAllocation {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long licenseId;
    private Long orgId;
    private Integer allocatedUsers;
    private Integer allocatedDevices;
    private String allocatedModules;
    private LocalDate validTo;
    private String status;
    private Long createdBy;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
