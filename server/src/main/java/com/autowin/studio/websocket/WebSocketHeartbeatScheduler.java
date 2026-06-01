package com.autowin.studio.websocket;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class WebSocketHeartbeatScheduler {

    private final WebSocketSessionManager sessionManager;

    @Scheduled(fixedRate = 60000)
    public void cleanupStaleSessions() {
        int before = sessionManager.getTotalOnlineCount();
        sessionManager.cleanupStaleSessions();
        int after = sessionManager.getTotalOnlineCount();
        if (before != after) {
            log.info("WebSocket stale session cleanup: {} -> {}", before, after);
        }
    }
}
