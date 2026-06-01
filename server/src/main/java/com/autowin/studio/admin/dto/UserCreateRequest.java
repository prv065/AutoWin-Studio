package com.autowin.studio.admin.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UserCreateRequest {

    @NotBlank(message = "用户名不能为空")
    private String username;

    @NotBlank(message = "密码不能为空")
    private String password;

    @NotNull(message = "组织ID不能为空")
    private Long orgId;

    private Long teamId;
    private String displayName;
    private String email;
    private String phone;
    private String role;
    private Integer maxDevices;
}
