package com.autowin.studio.dal.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("licenses")
public class License {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String licenseId;
    private String machineCode;
    private String contactName;
    private String contactPhone;
    private Integer maxUsers;
    private Integer maxDevices;
    private Integer allocatedUsers;
    private Integer allocatedDevices;
    private java.time.LocalDate validFrom;
    private java.time.LocalDate validTo;
    private String modules;
    private String status;
    private String filePath;
    private String fileSha256;
    private LocalDateTime issuedAt;
    private String issuedBy;
    private LocalDateTime lastVerifiedAt;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
