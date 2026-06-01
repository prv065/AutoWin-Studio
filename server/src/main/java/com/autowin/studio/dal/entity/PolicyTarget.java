package com.autowin.studio.dal.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("policy_targets")
public class PolicyTarget {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long policyId;
    private String targetType;
    private Long targetId;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
