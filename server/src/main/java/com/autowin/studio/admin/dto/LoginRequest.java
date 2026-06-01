package com.autowin.studio.admin.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class LoginRequest {

    @NotBlank(message = "用户名不能为空")
    private String username;

    @NotBlank(message = "密码不能为空")
    private String password;

    private String userType;
    private String deviceId;
    private String deviceName;
    private String platform;
    private String clientVersion;
}
