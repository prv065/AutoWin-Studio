package com.autowin.studio.admin.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ClientLoginRequest {

    @NotBlank(message = "用户名不能为空")
    private String username;

    @NotBlank(message = "密码不能为空")
    private String password;

    @NotBlank(message = "租户标识不能为空")
    private String tenantId;

    @NotBlank(message = "设备ID不能为空")
    private String deviceId;

    private String deviceName;
    private String osInfo;
    private String clientVersion;
    private String platform;

    @NotNull(message = "时间戳不能为空")
    private Long timestamp;

    @NotBlank(message = "nonce不能为空")
    private String nonce;

    private String keyId;
}
