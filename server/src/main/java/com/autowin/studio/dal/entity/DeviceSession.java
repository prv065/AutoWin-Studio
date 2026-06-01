package com.autowin.studio.dal.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("device_sessions")
public class DeviceSession {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;
    private String deviceId;
    private String sessionToken;
    private String ipAddress;
    private String userAgent;
    private LocalDateTime connectedAt;
    private LocalDateTime lastActiveAt;
    private Integer isOnline;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
