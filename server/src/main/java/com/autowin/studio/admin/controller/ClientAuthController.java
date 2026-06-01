package com.autowin.studio.admin.controller;

import com.autowin.studio.admin.dto.ClientLoginRequest;
import com.autowin.studio.admin.dto.ClientLoginResponse;
import com.autowin.studio.admin.service.ClientAuthService;
import com.autowin.studio.common.result.R;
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
public class ClientAuthController {

    private final ClientAuthService clientAuthService;

    @PostMapping("/client-login")
    @OpLog(action = "client_login", module = "auth", targetType = "user")
    public R<ClientLoginResponse> clientLogin(@Valid @RequestBody ClientLoginRequest request,
                                               HttpServletRequest httpRequest) {
        String ipAddress = getClientIp(httpRequest);
        String userAgent = httpRequest.getHeader("User-Agent");
        ClientLoginResponse response = clientAuthService.clientLogin(request, ipAddress, userAgent);
        return R.ok(response);
    }

    @PostMapping("/client-logout")
    public R<Void> clientLogout() {
        Long userId = TenantContext.getUserId();
        String userType = TenantContext.getUserType();
        if (userId != null && userType != null) {
            clientAuthService.clientLogout(userId, userType);
        }
        return R.ok();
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
