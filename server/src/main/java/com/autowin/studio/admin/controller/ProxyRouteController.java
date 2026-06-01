package com.autowin.studio.admin.controller;

import com.autowin.studio.admin.service.ProxyRouteService;
import com.autowin.studio.common.result.R;
import com.autowin.studio.dal.entity.ProxyRoute;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/proxy-routes")
@RequiredArgsConstructor
public class ProxyRouteController {

    private final ProxyRouteService proxyRouteService;

    @GetMapping
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<List<ProxyRoute>> listRoutes(@RequestParam(required = false) Boolean enabled) {
        return R.ok(proxyRouteService.listRoutes(enabled));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<ProxyRoute> getRoute(@PathVariable Long id) {
        return R.ok(proxyRouteService.getRouteById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('SYSADMIN')")
    public R<ProxyRoute> createRoute(@RequestBody ProxyRoute route) {
        return R.ok(proxyRouteService.createRoute(route));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('SYSADMIN')")
    public R<ProxyRoute> updateRoute(@PathVariable Long id, @RequestBody ProxyRoute route) {
        return R.ok(proxyRouteService.updateRoute(id, route));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('SYSADMIN')")
    public R<Void> deleteRoute(@PathVariable Long id) {
        proxyRouteService.deleteRoute(id);
        return R.ok(null);
    }
}
