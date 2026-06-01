package com.autowin.studio.dal.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("password_history")
public class PasswordHistory {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String userType;
    private Long userId;
    private String passwordHash;
    private String passwordSalt;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
