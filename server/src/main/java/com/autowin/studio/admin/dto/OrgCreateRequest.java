package com.autowin.studio.admin.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class OrgCreateRequest {

    @NotBlank(message = "组织名称不能为空")
    private String name;

    @NotNull(message = "父组织ID不能为空")
    private Long parentId;

    private String description;
    private Integer sortOrder;
}
