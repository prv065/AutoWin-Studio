package com.autowin.studio.admin.controller;

import com.autowin.studio.admin.service.NotificationService;
import com.autowin.studio.common.result.PageResult;
import com.autowin.studio.common.result.R;
import com.autowin.studio.dal.entity.Notification;
import com.autowin.studio.dal.entity.NotificationRead;
import com.autowin.studio.security.aspect.OpLog;
import com.autowin.studio.security.context.TenantContext;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping("/admin/notifications")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<PageResult<Notification>> listNotifications(
            @RequestParam(required = false) Long tenantId,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String level,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int pageSize) {
        return R.ok(notificationService.listNotifications(tenantId, type, level, status, page, pageSize));
    }

    @GetMapping("/admin/notifications/{id}")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<Notification> getNotification(@PathVariable Long id) {
        return R.ok(notificationService.getNotificationById(id));
    }

    @PostMapping("/admin/notifications")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "create_notification", module = "notification", targetType = "notification")
    public R<Notification> createNotification(@RequestBody Notification notification) {
        return R.ok(notificationService.createNotification(notification));
    }

    @PutMapping("/admin/notifications/{id}")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "update_notification", module = "notification", targetType = "notification")
    public R<Notification> updateNotification(@PathVariable Long id, @RequestBody Notification notification) {
        return R.ok(notificationService.updateNotification(id, notification));
    }

    @DeleteMapping("/admin/notifications/{id}")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "delete_notification", module = "notification", targetType = "notification")
    public R<Void> deleteNotification(@PathVariable Long id) {
        notificationService.deleteNotification(id);
        return R.ok();
    }

    @PostMapping("/admin/notifications/{id}/publish")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "publish_notification", module = "notification", targetType = "notification")
    public R<Notification> publishNotification(@PathVariable Long id) {
        return R.ok(notificationService.publishNotification(id));
    }

    @PostMapping("/admin/notifications/{id}/unpublish")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "unpublish_notification", module = "notification", targetType = "notification")
    public R<Notification> unpublishNotification(@PathVariable Long id) {
        return R.ok(notificationService.unpublishNotification(id));
    }

    @DeleteMapping("/admin/notifications/batch")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "batch_delete_notifications", module = "notification", targetType = "notification")
    public R<Void> batchDelete(@RequestBody List<Long> ids) {
        notificationService.batchDelete(ids);
        return R.ok();
    }

    @GetMapping("/admin/notifications/{id}/reads")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<List<NotificationRead>> getReadRecords(@PathVariable Long id) {
        return R.ok(notificationService.getReadRecords(id));
    }

    @GetMapping("/client/notifications")
    public R<List<Notification>> getActiveNotifications(
            @RequestParam(required = false) Long tenantId) {
        return R.ok(notificationService.getActiveNotifications(tenantId));
    }

    @PostMapping("/client/notifications/{id}/read")
    public R<Void> markAsRead(@PathVariable Long id) {
        Long userId = TenantContext.getUserId();
        String userType = TenantContext.getUserType();
        if (userId != null) {
            notificationService.markAsRead(id, userId, userType != null ? userType : "user");
        }
        return R.ok();
    }

    @PostMapping("/client/notifications/read-all")
    public R<Void> markAllAsRead() {
        Long userId = TenantContext.getUserId();
        String userType = TenantContext.getUserType();
        if (userId != null) {
            notificationService.markAllAsRead(userId, userType != null ? userType : "user");
        }
        return R.ok();
    }

    @GetMapping("/client/notifications/unread-count")
    public R<Map<String, Integer>> getUnreadCount() {
        Long userId = TenantContext.getUserId();
        String userType = TenantContext.getUserType();
        int count = 0;
        if (userId != null) {
            count = notificationService.getUnreadCount(userId, userType != null ? userType : "user");
        }
        return R.ok(Map.of("count", count));
    }
}
