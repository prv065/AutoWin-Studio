package com.autowin.studio.admin.dto;

import lombok.Data;

@Data
public class UserUpdateRequest {

    private String displayName;
    private String email;
    private String phone;
    private String role;
    private Integer maxDevices;
    private Long teamId;
}
