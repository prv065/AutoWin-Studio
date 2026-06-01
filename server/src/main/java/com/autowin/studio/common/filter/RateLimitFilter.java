package com.autowin.studio.common.filter;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.TimeUnit;

@Slf4j
@Component
@RequiredArgsConstructor
public class RateLimitFilter extends OncePerRequestFilter {

    private final StringRedisTemplate redisTemplate;
    private final ObjectMapper objectMapper;

    private static final String RATE_LIMIT_PREFIX = "rate_limit:";
    private static final int DEFAULT_RPM = 60;
    private static final int LOGIN_RPM = 10;
    private static final int HEARTBEAT_RPM = 30;
    private static final int TOOL_RPM = 120;
    private static final int ADMIN_RPM = 200;
    private static final int UPLOAD_RPM = 10;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        String path = request.getRequestURI();

        if (!path.startsWith("/api/")) {
            filterChain.doFilter(request, response);
            return;
        }

        String clientId = getClientIdentifier(request);
        int rpm = getRateLimit(path);
        String key = RATE_LIMIT_PREFIX + clientId + ":" + path;

        Long current = redisTemplate.opsForValue().increment(key);
        if (current != null && current == 1) {
            redisTemplate.expire(key, 1, TimeUnit.MINUTES);
        }

        if (current != null && current > rpm) {
            log.warn("Rate limit exceeded: clientId={}, path={}, rpm={}", clientId, path, current);
            response.setStatus(429);
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            response.setCharacterEncoding("UTF-8");
            objectMapper.writeValue(response.getWriter(),
                    Map.of("code", 429, "message", "请求过于频繁，请稍后再试"));
            return;
        }

        response.setHeader("X-RateLimit-Limit", String.valueOf(rpm));
        response.setHeader("X-RateLimit-Remaining", String.valueOf(Math.max(0, rpm - (current != null ? current : 0))));

        filterChain.doFilter(request, response);
    }

    private String getClientIdentifier(HttpServletRequest request) {
        String apiKey = request.getHeader("X-API-Key");
        if (apiKey != null && !apiKey.isEmpty()) {
            return "apikey:" + apiKey.substring(0, Math.min(8, apiKey.length()));
        }
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return "token:" + authHeader.substring(7, Math.min(20, authHeader.length()));
        }
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
            return xForwardedFor.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }

    private int getRateLimit(String path) {
        if (path.contains("/auth/login") || path.contains("/auth/client-login")) {
            return LOGIN_RPM;
        }
        if (path.contains("/client/heartbeat")) {
            return HEARTBEAT_RPM;
        }
        if (path.contains("/upload") || path.contains("/import")) {
            return UPLOAD_RPM;
        }
        if (path.contains("/admin/")) {
            return ADMIN_RPM;
        }
        if (path.contains("/client/ping") || path.contains("/client/traceroute")
                || path.contains("/client/password") || path.contains("/client/nettools")) {
            return TOOL_RPM;
        }
        return DEFAULT_RPM;
    }
}
