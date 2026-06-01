package com.autowin.studio.admin.controller;

import com.autowin.studio.admin.service.SystemConfigService;
import com.autowin.studio.common.result.R;
import com.autowin.studio.dal.entity.SystemConfig;
import com.autowin.studio.security.aspect.OpLog;
import com.autowin.studio.security.context.TenantContext;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class SystemConfigController {

    private final SystemConfigService systemConfigService;

    @GetMapping("/admin/configs")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<List<SystemConfig>> listConfigs(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Boolean isPublic) {
        return R.ok(systemConfigService.listConfigs(category, isPublic));
    }

    @GetMapping("/admin/configs/{key}")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<SystemConfig> getConfig(@PathVariable String key) {
        return R.ok(systemConfigService.getConfigByKey(key));
    }

    @PostMapping("/admin/configs")
    @PreAuthorize("hasRole('SYSADMIN')")
    @OpLog(action = "create_config", module = "system_config", targetType = "system_config")
    public R<SystemConfig> createConfig(@RequestBody SystemConfig config) {
        return R.ok(systemConfigService.createConfig(config));
    }

    @PutMapping("/admin/configs/{key}")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "update_config", module = "system_config", targetType = "system_config")
    public R<SystemConfig> updateConfig(@PathVariable String key, @RequestBody Map<String, String> body) {
        Long userId = TenantContext.getUserId();
        return R.ok(systemConfigService.updateConfig(key, body.get("value"), userId));
    }

    @DeleteMapping("/admin/configs/{key}")
    @PreAuthorize("hasRole('SYSADMIN')")
    @OpLog(action = "delete_config", module = "system_config", targetType = "system_config")
    public R<Void> deleteConfig(@PathVariable String key) {
        systemConfigService.deleteConfig(key);
        return R.ok();
    }

    @GetMapping("/admin/configs/public")
    public R<List<SystemConfig>> getPublicConfigs() {
        return R.ok(systemConfigService.getPublicConfigs());
    }

    @GetMapping("/admin/configs/category/{category}")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<Map<String, String>> getConfigsByCategory(@PathVariable String category) {
        return R.ok(systemConfigService.getConfigsAsMap(category));
    }
}
