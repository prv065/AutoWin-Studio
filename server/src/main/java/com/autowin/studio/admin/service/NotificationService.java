package com.autowin.studio.admin.service;

import com.autowin.studio.common.exception.BusinessException;
import com.autowin.studio.common.result.ErrorCode;
import com.autowin.studio.common.result.PageResult;
import com.autowin.studio.dal.entity.Notification;
import com.autowin.studio.dal.entity.NotificationRead;
import com.autowin.studio.dal.mapper.NotificationMapper;
import com.autowin.studio.dal.mapper.NotificationReadMapper;
import com.autowin.studio.websocket.WebSocketSessionManager;
import com.autowin.studio.websocket.message.WsMessage;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationMapper notificationMapper;
    private final NotificationReadMapper notificationReadMapper;
    private final WebSocketSessionManager sessionManager;

    public PageResult<Notification> listNotifications(Long tenantId, String type, String level,
                                                       String status, int page, int pageSize) {
        LambdaQueryWrapper<Notification> wrapper = new LambdaQueryWrapper<>();
        if (tenantId != null) {
            wrapper.eq(Notification::getTenantId, tenantId);
        }
        if (type != null && !type.isEmpty()) {
            wrapper.eq(Notification::getType, type);
        }
        if (level != null && !level.isEmpty()) {
            wrapper.eq(Notification::getLevel, level);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(Notification::getStatus, status);
        }
        wrapper.orderByDesc(Notification::getCreatedAt);

        Page<Notification> result = notificationMapper.selectPage(new Page<>(page, pageSize), wrapper);
        return new PageResult<>(result.getRecords(), result.getTotal(), page, pageSize);
    }

    public Notification getNotificationById(Long id) {
        Notification notification = notificationMapper.selectById(id);
        if (notification == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "通知不存在");
        }
        return notification;
    }

    @Transactional
    public Notification createNotification(Notification notification) {
        if (notification.getStatus() == null) {
            notification.setStatus("draft");
        }
        if (notification.getIsPinned() == null) {
            notification.setIsPinned(0);
        }
        if (notification.getReadCount() == null) {
            notification.setReadCount(0);
        }
        if (notification.getScopeType() == null) {
            notification.setScopeType("all");
        }
        if (notification.getTargetClient() == null) {
            notification.setTargetClient("all");
        }
        notificationMapper.insert(notification);
        return notification;
    }

    @Transactional
    public Notification updateNotification(Long id, Notification updates) {
        Notification notification = getNotificationById(id);
        if (updates.getTitle() != null) notification.setTitle(updates.getTitle());
        if (updates.getContent() != null) notification.setContent(updates.getContent());
        if (updates.getRichContent() != null) notification.setRichContent(updates.getRichContent());
        if (updates.getCoverImage() != null) notification.setCoverImage(updates.getCoverImage());
        if (updates.getAttachmentUrl() != null) notification.setAttachmentUrl(updates.getAttachmentUrl());
        if (updates.getType() != null) notification.setType(updates.getType());
        if (updates.getLevel() != null) notification.setLevel(updates.getLevel());
        if (updates.getScopeType() != null) notification.setScopeType(updates.getScopeType());
        if (updates.getScopeIds() != null) notification.setScopeIds(updates.getScopeIds());
        if (updates.getTargetClient() != null) notification.setTargetClient(updates.getTargetClient());
        if (updates.getIsPinned() != null) notification.setIsPinned(updates.getIsPinned());
        if (updates.getPublishAt() != null) notification.setPublishAt(updates.getPublishAt());
        if (updates.getExpireAt() != null) notification.setExpireAt(updates.getExpireAt());
        notificationMapper.updateById(notification);
        return notification;
    }

    @Transactional
    public void deleteNotification(Long id) {
        getNotificationById(id);
        notificationMapper.deleteById(id);
        notificationReadMapper.delete(
                new LambdaQueryWrapper<NotificationRead>().eq(NotificationRead::getNotificationId, id));
    }

    @Transactional
    public Notification publishNotification(Long id) {
        Notification notification = getNotificationById(id);
        notification.setStatus("published");
        notification.setPublishedAt(LocalDateTime.now());
        notificationMapper.updateById(notification);

        pushNotificationToClients(notification);

        return notification;
    }

    private void pushNotificationToClients(Notification notification) {
        WsMessage pushMsg = WsMessage.of("notification.new",
                Map.of("id", notification.getId(),
                        "title", notification.getTitle(),
                        "level", notification.getLevel() != null ? notification.getLevel() : "info",
                        "type", notification.getType() != null ? notification.getType() : "system"));

        if ("all".equals(notification.getScopeType())) {
            sessionManager.sendToAll(pushMsg);
        } else if ("org".equals(notification.getScopeType()) && notification.getScopeIds() != null) {
            List<Long> orgIds = parseIds(notification.getScopeIds());
            for (Long orgId : orgIds) {
                sessionManager.sendToOrg(orgId, pushMsg);
            }
        } else if ("user".equals(notification.getScopeType()) && notification.getScopeIds() != null) {
            List<Long> userIds = parseIds(notification.getScopeIds());
            for (Long userId : userIds) {
                sessionManager.sendToUser(userId, "user", pushMsg);
            }
        }

        log.info("Notification pushed: id={}, scope={}, target={}", notification.getId(),
                notification.getScopeType(), notification.getScopeIds());
    }

    private List<Long> parseIds(String ids) {
        return Arrays.stream(ids.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .map(Long::parseLong)
                .collect(Collectors.toList());
    }

    @Transactional
    public Notification unpublishNotification(Long id) {
        Notification notification = getNotificationById(id);
        notification.setStatus("draft");
        notificationMapper.updateById(notification);
        return notification;
    }

    public List<Notification> getActiveNotifications(Long tenantId) {
        LocalDateTime now = LocalDateTime.now();
        return notificationMapper.selectList(
                new LambdaQueryWrapper<Notification>()
                        .eq(Notification::getStatus, "published")
                        .eq(tenantId != null, Notification::getTenantId, tenantId)
                        .le(Notification::getPublishAt, now)
                        .and(w -> w.isNull(Notification::getExpireAt)
                                .or().gt(Notification::getExpireAt, now))
                        .orderByDesc(Notification::getIsPinned)
                        .orderByDesc(Notification::getPublishedAt));
    }

    @Transactional
    public void batchDelete(List<Long> ids) {
        notificationMapper.deleteBatchIds(ids);
        notificationReadMapper.delete(
                new LambdaQueryWrapper<NotificationRead>().in(NotificationRead::getNotificationId, ids));
    }

    @Transactional
    public boolean markAsRead(Long notificationId, Long userId, String userType) {
        Long exists = notificationReadMapper.selectCount(
                new LambdaQueryWrapper<NotificationRead>()
                        .eq(NotificationRead::getNotificationId, notificationId)
                        .eq(NotificationRead::getUserId, userId)
                        .eq(NotificationRead::getUserType, userType));
        if (exists > 0) {
            return false;
        }

        NotificationRead read = new NotificationRead();
        read.setNotificationId(notificationId);
        read.setUserId(userId);
        read.setUserType(userType);
        read.setReadAt(LocalDateTime.now());
        notificationReadMapper.insert(read);

        Notification notification = notificationMapper.selectById(notificationId);
        if (notification != null) {
            notification.setReadCount(notification.getReadCount() != null ? notification.getReadCount() + 1 : 1);
            notificationMapper.updateById(notification);
        }

        return true;
    }

    @Transactional
    public void markAllAsRead(Long userId, String userType) {
        List<Notification> activeNotifications = getActiveNotifications(null);
        for (Notification notification : activeNotifications) {
            markAsRead(notification.getId(), userId, userType);
        }
    }

    public List<NotificationRead> getReadRecords(Long notificationId) {
        return notificationReadMapper.selectList(
                new LambdaQueryWrapper<NotificationRead>()
                        .eq(NotificationRead::getNotificationId, notificationId)
                        .orderByDesc(NotificationRead::getReadAt));
    }

    public int getUnreadCount(Long userId, String userType) {
        List<Notification> activeNotifications = getActiveNotifications(null);
        if (activeNotifications.isEmpty()) {
            return 0;
        }

        List<Long> notificationIds = activeNotifications.stream()
                .map(Notification::getId).collect(Collectors.toList());

        Long readCount = notificationReadMapper.selectCount(
                new LambdaQueryWrapper<NotificationRead>()
                        .eq(NotificationRead::getUserId, userId)
                        .eq(NotificationRead::getUserType, userType)
                        .in(NotificationRead::getNotificationId, notificationIds));

        return (int) (notificationIds.size() - readCount);
    }
}
