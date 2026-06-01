package com.autowin.studio.admin.controller;

import com.autowin.studio.admin.dto.*;
import com.autowin.studio.admin.service.AuthService;
import com.autowin.studio.admin.service.EncryptionService;
import com.autowin.studio.common.result.R;
import com.autowin.studio.dal.entity.EncryptionKey;
import com.autowin.studio.security.aspect.OpLog;
import com.autowin.studio.security.context.TenantContext;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final EncryptionService encryptionService;

    @PostMapping("/login")
    public R<LoginResponse> login(@Valid @RequestBody LoginRequest request, HttpServletRequest httpRequest) {
        String ipAddress = getClientIp(httpRequest);
        String userAgent = httpRequest.getHeader("User-Agent");
        LoginResponse response = authService.login(request, ipAddress, userAgent);
        return R.ok(response);
    }

    @PostMapping("/logout")
    public R<Void> logout() {
        Long userId = TenantContext.getUserId();
        String userType = TenantContext.getUserType();
        if (userId != null && userType != null) {
            authService.logout(userId, userType);
        }
        return R.ok();
    }

    @PostMapping("/client-logout")
    public R<Void> clientLogout(HttpServletRequest httpRequest) {
        Long userId = TenantContext.getUserId();
        String userType = TenantContext.getUserType();
        if (userId != null && userType != null) {
            authService.logout(userId, userType);
        }
        return R.ok();
    }

    @PostMapping("/refresh")
    public R<LoginResponse> refreshToken(@Valid @RequestBody RefreshTokenRequest request) {
        LoginResponse response = authService.refreshToken(request);
        return R.ok(response);
    }

    @GetMapping("/encryption-config")
    public R<EncryptionConfigResponse> getEncryptionConfig() {
        return R.ok(authService.getEncryptionConfig());
    }

    @PostMapping("/nonce")
    public R<Map<String, String>> generateNonce(@RequestBody Map<String, String> body) {
        String deviceId = body.getOrDefault("deviceId", "anonymous");
        String nonce = authService.generateNonce(deviceId);
        return R.ok(Map.of("nonce", nonce));
    }

    @PostMapping("/admin/rotate-key")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('SYSADMIN')")
    @OpLog(action = "rotate_encryption_key", module = "security", targetType = "encryption_key")
    public R<EncryptionKey> rotateEncryptionKey() {
        return R.ok(encryptionService.rotateKey());
    }

    private String getClientIp(HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("X-Real-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getRemoteAddr();
        }
        if (ip != null && ip.contains(",")) {
            ip = ip.split(",")[0].trim();
        }
        return ip;
    }
}
