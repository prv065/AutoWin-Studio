package com.autowin.studio.websocket;

import com.autowin.studio.admin.service.DeviceService;
import com.autowin.studio.dal.entity.Device;
import com.autowin.studio.websocket.message.WsMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.WebSocketSession;

import java.time.LocalDateTime;
import java.util.Map;

@Slf4j
@Component
@RequiredArgsConstructor
public class WebSocketMessageDispatcher {

    private final WebSocketSessionManager sessionManager;
    private final DeviceService deviceService;

    public void dispatch(WebSocketSession session, WsMessage message) {
        Long userId = (Long) session.getAttributes().get("userId");
        String userType = (String) session.getAttributes().get("userType");
        String deviceId = (String) session.getAttributes().get("deviceId");

        try {
            switch (message.getType()) {
                case WsMessage.Types.HEARTBEAT_PING -> handleHeartbeat(session, message, userId, deviceId);
                case "client.hello" -> handleClientHello(session, message, userId);
                case "client.metrics" -> handleClientMetrics(session, message, userId, deviceId);
                default -> {
                    log.warn("Unknown WebSocket message type: {} from userId={}", message.getType(), userId);
                    WsMessage error = WsMessage.of(WsMessage.Types.SYSTEM_ERROR,
                            Map.of("message", "未知的消息类型", "type", message.getType()));
                    sessionManager.sendToSession(session, error);
                }
            }
        } catch (Exception e) {
            log.error("Error dispatching WebSocket message: type={}, userId={}, error={}",
                    message.getType(), userId, e.getMessage());
        }
    }

    private void handleHeartbeat(WebSocketSession session, WsMessage message, Long userId, String deviceId) {
        WsMessage pong = WsMessage.of(WsMessage.Types.HEARTBEAT_PONG,
                Map.of("serverTime", System.currentTimeMillis()));
        if (message.getRequestId() != null) {
            pong.setRequestId(message.getRequestId());
        }
        sessionManager.sendToSession(session, pong);

        if (deviceId != null && !"unknown".equals(deviceId)) {
            try {
                deviceService.heartbeat(deviceId, null, null, null, null, null,
                        null, null, null, null, null, null);
            } catch (Exception e) {
                log.debug("Heartbeat device update skipped: deviceId={}, error={}", deviceId, e.getMessage());
            }
        }
    }

    private void handleClientHello(WebSocketSession session, WsMessage message, Long userId) {
        log.info("Client hello: userId={}, data={}", userId, message.getData());
        if (message.getData() instanceof Map data) {
            String deviceId = (String) data.get("deviceId");
            if (deviceId != null) {
                session.getAttributes().put("deviceId", deviceId);
            }
            String deviceName = (String) data.get("deviceName");
            if (deviceName != null) {
                session.getAttributes().put("deviceName", deviceName);
            }
        }

        WsMessage ack = WsMessage.of("server.hello",
                Map.of("serverTime", System.currentTimeMillis(),
                        "heartbeatInterval", 30,
                        "policyRefreshInterval", 300));
        sessionManager.sendToSession(session, ack);
    }

    private void handleClientMetrics(WebSocketSession session, WsMessage message, Long userId, String deviceId) {
        if (message.getData() instanceof Map data) {
            try {
                java.math.BigDecimal cpuUsage = data.get("cpuUsage") != null
                        ? new java.math.BigDecimal(data.get("cpuUsage").toString()) : null;
                Long memoryTotal = data.get("memoryTotal") != null
                        ? Long.parseLong(data.get("memoryTotal").toString()) : null;
                Long memoryUsed = data.get("memoryUsed") != null
                        ? Long.parseLong(data.get("memoryUsed").toString()) : null;
                Long diskTotal = data.get("diskTotal") != null
                        ? Long.parseLong(data.get("diskTotal").toString()) : null;
                Long diskUsed = data.get("diskUsed") != null
                        ? Long.parseLong(data.get("diskUsed").toString()) : null;

                if (deviceId != null && !"unknown".equals(deviceId)) {
                    deviceService.heartbeat(deviceId, null, null, null, null,
                            cpuUsage, memoryTotal, memoryUsed, diskTotal, diskUsed, null, null);
                }
            } catch (Exception e) {
                log.debug("Failed to process client metrics: userId={}, error={}", userId, e.getMessage());
            }
        }
    }
}
