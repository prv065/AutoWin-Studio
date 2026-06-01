package com.autowin.studio.admin.dto;

import lombok.Data;

@Data
public class OrgUpdateRequest {

    private String name;
    private String description;
    private Integer sortOrder;
}
