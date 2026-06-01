package com.autowin.studio.dal.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("devices")
public class Device {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;
    private Long orgId;
    private String deviceId;
    private String deviceName;
    private String platform;
    private String osVersion;
    private String appVersion;
    private String cpuModel;
    private BigDecimal cpuUsage;
    private Long memoryTotal;
    private Long memoryUsed;
    private Long diskTotal;
    private Long diskUsed;
    private String ipAddress;
    private String macAddress;
    private String pushToken;
    private LocalDateTime lastHeartbeatAt;
    private LocalDateTime lastLoginAt;
    private String status;
    private LocalDateTime boundAt;
    private LocalDateTime unboundAt;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
