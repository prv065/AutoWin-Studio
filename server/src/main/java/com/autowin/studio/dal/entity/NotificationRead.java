package com.autowin.studio.dal.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("notification_reads")
public class NotificationRead {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long notificationId;
    private Long userId;
    private String userType;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime readAt;
}
