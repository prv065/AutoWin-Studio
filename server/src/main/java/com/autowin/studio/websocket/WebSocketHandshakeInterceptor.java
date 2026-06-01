package com.autowin.studio.websocket;

import com.autowin.studio.security.util.JwtUtil;
import io.jsonwebtoken.Claims;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.http.server.ServletServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.socket.WebSocketHandler;
import org.springframework.web.socket.server.HandshakeInterceptor;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.util.Map;

@Slf4j
@Component
@RequiredArgsConstructor
public class WebSocketHandshakeInterceptor implements HandshakeInterceptor {

    private final JwtUtil jwtUtil;

    @Override
    public boolean beforeHandshake(ServerHttpRequest request, ServerHttpResponse response,
                                   WebSocketHandler wsHandler, Map<String, Object> attributes) throws Exception {
        String token = extractToken(request);
        if (!StringUtils.hasText(token)) {
            log.warn("WebSocket handshake rejected: no token provided");
            return false;
        }

        if (!jwtUtil.validateToken(token)) {
            log.warn("WebSocket handshake rejected: invalid token");
            return false;
        }

        try {
            Claims claims = jwtUtil.parseToken(token);
            String tokenType = claims.get("tokenType", String.class);
            if (!"access".equals(tokenType)) {
                log.warn("WebSocket handshake rejected: not access token");
                return false;
            }

            Long userId = Long.parseLong(claims.getSubject());
            String userType = claims.get("userType", String.class);
            String username = claims.get("username", String.class);
            String role = claims.get("role", String.class);
            Long orgId = claims.get("orgId", Long.class);

            attributes.put("userId", userId);
            attributes.put("userType", userType);
            attributes.put("username", username);
            attributes.put("role", role);
            attributes.put("orgId", orgId != null ? orgId : 0L);
            attributes.put("token", token);

            log.info("WebSocket handshake accepted: userId={}, userType={}, username={}", userId, userType, username);
            return true;
        } catch (Exception e) {
            log.warn("WebSocket handshake rejected: token parse error - {}", e.getMessage());
            return false;
        }
    }

    @Override
    public void afterHandshake(ServerHttpRequest request, ServerHttpResponse response,
                               WebSocketHandler wsHandler, Exception exception) {
        if (exception != null) {
            log.error("WebSocket handshake error", exception);
        }
    }

    private String extractToken(ServerHttpRequest request) {
        URI uri = request.getURI();
        String token = UriComponentsBuilder.fromUri(uri).build().getQueryParams().getFirst("token");
        if (StringUtils.hasText(token)) {
            return token;
        }

        if (request instanceof ServletServerHttpRequest servletRequest) {
            String authHeader = servletRequest.getServletRequest().getHeader("Authorization");
            if (StringUtils.hasText(authHeader) && authHeader.startsWith("Bearer ")) {
                return authHeader.substring(7);
            }
        }

        return null;
    }
}
