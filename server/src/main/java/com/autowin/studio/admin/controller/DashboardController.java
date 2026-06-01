package com.autowin.studio.admin.controller;

import com.autowin.studio.admin.service.DashboardService;
import com.autowin.studio.common.result.R;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/overview")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<Map<String, Object>> getOverview(@RequestParam(required = false) Long orgId) {
        return R.ok(dashboardService.getOverview(orgId));
    }

    @GetMapping("/login-trend")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<List<Map<String, Object>>> getLoginTrend(
            @RequestParam(required = false) Long orgId,
            @RequestParam(defaultValue = "7") int days) {
        return R.ok(dashboardService.getLoginTrend(orgId, days));
    }

    @GetMapping("/device-distribution")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<List<Map<String, Object>>> getDeviceDistribution(
            @RequestParam(required = false) Long orgId) {
        return R.ok(dashboardService.getDeviceDistribution(orgId));
    }

    @GetMapping("/recent-logins")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<List<Map<String, Object>>> getRecentLogins(
            @RequestParam(required = false) Long orgId,
            @RequestParam(defaultValue = "10") int limit) {
        return R.ok(dashboardService.getRecentLogins(orgId, limit));
    }
}
