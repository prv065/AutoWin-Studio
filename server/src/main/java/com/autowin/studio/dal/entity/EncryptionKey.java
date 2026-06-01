package com.autowin.studio.dal.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("encryption_keys")
public class EncryptionKey {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String keyId;
    private String aesKey;
    private String status;
    private LocalDateTime rotatedAt;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
