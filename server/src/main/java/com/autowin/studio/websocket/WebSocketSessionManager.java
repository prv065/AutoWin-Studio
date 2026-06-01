package com.autowin.studio.websocket;

import com.autowin.studio.websocket.message.WsMessage;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.WebSocketSession;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

@Slf4j
@Component
@RequiredArgsConstructor
public class WebSocketSessionManager {

    private static final String REDIS_ONLINE_KEY_PREFIX = "ws:online:";
    private static final String REDIS_USER_SESSIONS_PREFIX = "ws:sessions:";

    private final ObjectMapper objectMapper;
    private final StringRedisTemplate redisTemplate;

    private final Map<String, WebSocketSession> sessionsById = new ConcurrentHashMap<>();
    private final Map<String, Set<String>> userSessionMap = new ConcurrentHashMap<>();

    public void registerSession(Long userId, String userType, String deviceId, WebSocketSession session) {
        sessionsById.put(session.getId(), session);

        String userKey = userId + ":" + userType;
        userSessionMap.computeIfAbsent(userKey, k -> ConcurrentHashMap.newKeySet()).add(session.getId());

        session.getAttributes().put("deviceId", deviceId != null ? deviceId : "unknown");

        String redisKey = REDIS_ONLINE_KEY_PREFIX + userKey;
        redisTemplate.opsForSet().add(redisKey, session.getId() + ":" + (deviceId != null ? deviceId : "unknown"));
        redisTemplate.expire(redisKey, java.time.Duration.ofHours(24));

        log.debug("Session registered: userId={}, sessionId={}, total sessions for user={}",
                userId, session.getId(), userSessionMap.getOrDefault(userKey, Set.of()).size());
    }

    public void removeSession(Long userId, String userType, String deviceId, String sessionId) {
        sessionsById.remove(sessionId);

        String userKey = userId + ":" + userType;
        Set<String> userSessions = userSessionMap.get(userKey);
        if (userSessions != null) {
            userSessions.remove(sessionId);
            if (userSessions.isEmpty()) {
                userSessionMap.remove(userKey);
                redisTemplate.delete(REDIS_ONLINE_KEY_PREFIX + userKey);
            } else {
                redisTemplate.opsForSet().remove(REDIS_ONLINE_KEY_PREFIX + userKey,
                        sessionId + ":" + (deviceId != null ? deviceId : "unknown"));
            }
        }

        log.debug("Session removed: userId={}, sessionId={}", userId, sessionId);
    }

    public WebSocketSession getSession(String sessionId) {
        return sessionsById.get(sessionId);
    }

    public List<WebSocketSession> getUserSessions(Long userId, String userType) {
        String userKey = userId + ":" + userType;
        Set<String> sessionIds = userSessionMap.get(userKey);
        if (sessionIds == null || sessionIds.isEmpty()) {
            return List.of();
        }

        List<WebSocketSession> result = new ArrayList<>();
        for (String sid : sessionIds) {
            WebSocketSession session = sessionsById.get(sid);
            if (session != null && session.isOpen()) {
                result.add(session);
            }
        }
        return result;
    }

    public int getOnlineSessionCount(Long userId, String userType) {
        String userKey = userId + ":" + userType;
        Set<String> sessions = userSessionMap.get(userKey);
        return sessions != null ? sessions.size() : 0;
    }

    public int getTotalOnlineCount() {
        return sessionsById.size();
    }

    public boolean isUserOnline(Long userId, String userType) {
        String userKey = userId + ":" + userType;
        Set<String> sessions = userSessionMap.get(userKey);
        if (sessions == null || sessions.isEmpty()) {
            return false;
        }
        return sessions.stream().anyMatch(sid -> {
            WebSocketSession session = sessionsById.get(sid);
            return session != null && session.isOpen();
        });
    }

    public void sendToUser(Long userId, String userType, WsMessage message) {
        List<WebSocketSession> userSessions = getUserSessions(userId, userType);
        for (WebSocketSession session : userSessions) {
            sendToSession(session, message);
        }
    }

    public void sendToSession(WebSocketSession session, WsMessage message) {
        if (session == null || !session.isOpen()) {
            return;
        }
        try {
            String payload = objectMapper.writeValueAsString(message);
            synchronized (session) {
                session.sendMessage(new org.springframework.web.socket.TextMessage(payload));
            }
        } catch (Exception e) {
            log.error("Failed to send WebSocket message: sessionId={}, error={}", session.getId(), e.getMessage());
        }
    }

    public void sendToAll(WsMessage message) {
        for (WebSocketSession session : sessionsById.values()) {
            sendToSession(session, message);
        }
    }

    public void sendToOrg(Long orgId, WsMessage message) {
        for (WebSocketSession session : sessionsById.values()) {
            Object sessionOrgId = session.getAttributes().get("orgId");
            if (sessionOrgId != null && sessionOrgId.equals(orgId)) {
                sendToSession(session, message);
            }
        }
    }

    public void closeSession(Long userId, String userType, String deviceId, String reason) {
        List<WebSocketSession> userSessions = getUserSessions(userId, userType);
        for (WebSocketSession session : userSessions) {
            String sessionDeviceId = (String) session.getAttributes().get("deviceId");
            if (deviceId == null || deviceId.equals(sessionDeviceId)) {
                try {
                    WsMessage closeMsg = WsMessage.builder()
                            .type("system.force_logout")
                            .data(Map.of("reason", reason != null ? reason : "强制下线"))
                            .build();
                    sendToSession(session, closeMsg);
                    session.close(org.springframework.web.socket.CloseStatus.NORMAL);
                } catch (Exception e) {
                    log.error("Failed to close WebSocket session: {}", e.getMessage());
                }
            }
        }
    }

    public void cleanupStaleSessions() {
        List<String> staleSessionIds = new ArrayList<>();
        for (Map.Entry<String, WebSocketSession> entry : sessionsById.entrySet()) {
            if (!entry.getValue().isOpen()) {
                staleSessionIds.add(entry.getKey());
            }
        }
        for (String sid : staleSessionIds) {
            WebSocketSession session = sessionsById.remove(sid);
            if (session != null) {
                Long userId = (Long) session.getAttributes().get("userId");
                String userType = (String) session.getAttributes().get("userType");
                if (userId != null && userType != null) {
                    String userKey = userId + ":" + userType;
                    Set<String> userSessions = userSessionMap.get(userKey);
                    if (userSessions != null) {
                        userSessions.remove(sid);
                        if (userSessions.isEmpty()) {
                            userSessionMap.remove(userKey);
                        }
                    }
                }
            }
        }
        if (!staleSessionIds.isEmpty()) {
            log.info("Cleaned up {} stale WebSocket sessions", staleSessionIds.size());
        }
    }
}
