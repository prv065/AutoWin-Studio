package com.autowin.studio.common.config;

import com.autowin.studio.websocket.WebSocketHandshakeHandler;
import com.autowin.studio.websocket.WebSocketHandshakeInterceptor;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.http.server.ServletServerHttpRequest;
import org.springframework.web.socket.WebSocketHandler;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;
import org.springframework.web.socket.server.HandshakeInterceptor;

import java.util.Map;

@Configuration
@EnableWebSocket
@RequiredArgsConstructor
public class WebSocketConfig implements WebSocketConfigurer {

    private final WebSocketHandshakeHandler webSocketHandshakeHandler;
    private final WebSocketHandshakeInterceptor webSocketHandshakeInterceptor;

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(webSocketHandshakeHandler, "/ws")
                .addInterceptors(webSocketHandshakeInterceptor)
                .setAllowedOrigins("*");

        registry.addHandler(webSocketHandshakeHandler, "/ws/sockjs")
                .addInterceptors(webSocketHandshakeInterceptor)
                .setAllowedOrigins("*")
                .withSockJS();
    }
}
