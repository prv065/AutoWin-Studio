package com.autowin.studio.security.filter;

import com.autowin.studio.security.context.TenantContext;
import com.autowin.studio.security.util.JwtUtil;
import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        String apiKey = request.getHeader("X-API-Key");
        if (StringUtils.hasText(apiKey)) {
            handleApiKeyAuth(apiKey);
        } else {
            String token = extractToken(request);
            if (StringUtils.hasText(token) && jwtUtil.validateToken(token)) {
                handleJwtAuth(token);
            }
        }

        try {
            filterChain.doFilter(request, response);
        } finally {
            TenantContext.clear();
        }
    }

    private void handleJwtAuth(String token) {
        try {
            Claims claims = jwtUtil.parseToken(token);

            String tokenType = claims.get("tokenType", String.class);
            if (!"access".equals(tokenType)) {
                return;
            }

            Long userId = Long.parseLong(claims.getSubject());
            String userType = claims.get("userType", String.class);
            String username = claims.get("username", String.class);
            String role = claims.get("role", String.class);
            Long orgId = claims.get("orgId", Long.class);

            TenantContext.setUserId(userId);
            TenantContext.setUserType(userType);
            TenantContext.setRole(role);
            if (orgId != null && orgId > 0) {
                TenantContext.setTenantId(orgId);
            }

            List<SimpleGrantedAuthority> authorities = List.of(
                    new SimpleGrantedAuthority("ROLE_" + role.toUpperCase())
            );

            UsernamePasswordAuthenticationToken authentication =
                    new UsernamePasswordAuthenticationToken(userId, null, authorities);
            authentication.setDetails(userType);

            SecurityContextHolder.getContext().setAuthentication(authentication);

        } catch (Exception e) {
            log.debug("JWT authentication failed: {}", e.getMessage());
            SecurityContextHolder.clearContext();
            TenantContext.clear();
        }
    }

    private void handleApiKeyAuth(String apiKey) {
        try {
            if (apiKey.startsWith("ak_") && apiKey.length() >= 32) {
                String role = "SYSADMIN";
                Long userId = 0L;

                TenantContext.setUserId(userId);
                TenantContext.setUserType("apikey");
                TenantContext.setRole(role);

                List<SimpleGrantedAuthority> authorities = List.of(
                        new SimpleGrantedAuthority("ROLE_" + role)
                );

                UsernamePasswordAuthenticationToken authentication =
                        new UsernamePasswordAuthenticationToken("apikey:" + apiKey.substring(0, 8), null, authorities);
                authentication.setDetails("apikey");

                SecurityContextHolder.getContext().setAuthentication(authentication);
                log.debug("API Key authentication successful: {}", apiKey.substring(0, 8) + "***");
            } else {
                log.warn("Invalid API Key format");
            }
        } catch (Exception e) {
            log.debug("API Key authentication failed: {}", e.getMessage());
            SecurityContextHolder.clearContext();
            TenantContext.clear();
        }
    }

    private String extractToken(HttpServletRequest request) {
        String bearerToken = request.getHeader("Authorization");
        if (StringUtils.hasText(bearerToken) && bearerToken.startsWith("Bearer ")) {
            return bearerToken.substring(7);
        }
        return null;
    }
}
