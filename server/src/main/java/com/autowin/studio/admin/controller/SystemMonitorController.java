package com.autowin.studio.admin.controller;

import com.autowin.studio.admin.service.SystemMonitorService;
import com.autowin.studio.common.result.R;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/monitor")
@RequiredArgsConstructor
public class SystemMonitorController {

    private final SystemMonitorService systemMonitorService;

    @GetMapping("/health")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<Map<String, Object>> getSystemHealth() {
        return R.ok(systemMonitorService.getSystemHealth());
    }

    @GetMapping("/jvm")
    @PreAuthorize("hasRole('SYSADMIN')")
    public R<Map<String, Object>> getJvmMetrics() {
        return R.ok(systemMonitorService.getJvmMetrics());
    }

    @GetMapping("/os")
    @PreAuthorize("hasRole('SYSADMIN')")
    public R<Map<String, Object>> getOsMetrics() {
        return R.ok(systemMonitorService.getOsMetrics());
    }
}
