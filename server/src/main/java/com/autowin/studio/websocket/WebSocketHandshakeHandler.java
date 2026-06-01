package com.autowin.studio.websocket;

import com.autowin.studio.websocket.message.WsMessage;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Component
@RequiredArgsConstructor
public class WebSocketHandshakeHandler extends TextWebSocketHandler {

    private final ObjectMapper objectMapper;
    private final WebSocketSessionManager sessionManager;
    private final WebSocketMessageDispatcher messageDispatcher;

    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws Exception {
        Long userId = getUserId(session);
        String userType = getUserType(session);
        String deviceId = getDeviceId(session);

        if (userId == null) {
            log.warn("WebSocket connection rejected: no userId in session attributes");
            session.close(CloseStatus.POLICY_VIOLATION);
            return;
        }

        sessionManager.registerSession(userId, userType, deviceId, session);
        log.info("WebSocket connected: userId={}, userType={}, deviceId={}, sessionId={}",
                userId, userType, deviceId, session.getId());

        WsMessage welcome = WsMessage.builder()
                .type("system.connected")
                .data(Map.of("serverTime", System.currentTimeMillis(), "sessionId", session.getId()))
                .build();
        sendMessage(session, welcome);
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage textMessage) throws Exception {
        Long userId = getUserId(session);
        try {
            WsMessage message = objectMapper.readValue(textMessage.getPayload(), WsMessage.class);
            log.debug("WebSocket message received: userId={}, type={}", userId, message.getType());
            messageDispatcher.dispatch(session, message);
        } catch (Exception e) {
            log.error("WebSocket message parse error: userId={}, error={}", userId, e.getMessage());
            WsMessage error = WsMessage.builder()
                    .type("system.error")
                    .data(Map.of("message", "消息格式错误", "code", "WS_PARSE_ERROR"))
                    .build();
            sendMessage(session, error);
        }
    }

    @Override
    public void handleTransportError(WebSocketSession session, Throwable exception) throws Exception {
        Long userId = getUserId(session);
        log.error("WebSocket transport error: userId={}, error={}", userId, exception.getMessage());
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) throws Exception {
        Long userId = getUserId(session);
        String userType = getUserType(session);
        String deviceId = getDeviceId(session);

        sessionManager.removeSession(userId, userType, deviceId, session.getId());
        log.info("WebSocket disconnected: userId={}, userType={}, deviceId={}, status={}",
                userId, userType, deviceId, status);
    }

    @Override
    public boolean supportsPartialMessages() {
        return false;
    }

    public void sendMessage(WebSocketSession session, WsMessage message) {
        if (!session.isOpen()) {
            return;
        }
        try {
            String payload = objectMapper.writeValueAsString(message);
            synchronized (session) {
                session.sendMessage(new TextMessage(payload));
            }
        } catch (IOException e) {
            log.error("WebSocket send message error: sessionId={}, error={}", session.getId(), e.getMessage());
        }
    }

    private Long getUserId(WebSocketSession session) {
        Object userId = session.getAttributes().get("userId");
        return userId != null ? (Long) userId : null;
    }

    private String getUserType(WebSocketSession session) {
        Object userType = session.getAttributes().get("userType");
        return userType != null ? (String) userType : null;
    }

    private String getDeviceId(WebSocketSession session) {
        Object deviceId = session.getAttributes().get("deviceId");
        return deviceId != null ? (String) deviceId : null;
    }
}
