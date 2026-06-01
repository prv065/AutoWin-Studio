package com.autowin.studio.dal.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("login_logs")
public class LoginLog {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String username;
    private String userType;
    private String displayName;
    private String deviceName;
    private LocalDateTime loginTime;
    private LocalDateTime logoutTime;
    private String ipAddress;
    private String clientVersion;
    private String browserInfo;
    private String loginResult;
    private String failureReason;
    private String sessionId;
    private Long orgId;
    private String port;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
