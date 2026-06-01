package com.autowin.studio.admin.controller;

import com.autowin.studio.admin.service.PluginService;
import com.autowin.studio.common.result.ErrorCode;
import com.autowin.studio.common.result.PageResult;
import com.autowin.studio.common.result.R;
import com.autowin.studio.dal.entity.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/plugins")
@RequiredArgsConstructor
public class PluginController {

    private final PluginService pluginService;

    @GetMapping
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<PageResult<Plugin>> listPlugins(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String category,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int pageSize) {
        return R.ok(pluginService.listPlugins(status, category, page, pageSize));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<Plugin> getPlugin(@PathVariable Long id) {
        return R.ok(pluginService.getPluginById(id));
    }

    @PostMapping(value = "/install", consumes = MediaType.APPLICATION_JSON_VALUE)
    @PreAuthorize("hasRole('SYSADMIN')")
    public R<Plugin> installPlugin(@RequestBody Map<String, String> body) {
        String manifest = body.get("manifest");
        if (manifest == null || manifest.isEmpty()) {
            return R.fail(ErrorCode.BAD_REQUEST, "manifest 不能为空");
        }
        return R.ok(pluginService.installPlugin(manifest));
    }

    @PostMapping("/{id}/enable")
    @PreAuthorize("hasRole('SYSADMIN')")
    public R<Plugin> enablePlugin(@PathVariable Long id) {
        return R.ok(pluginService.enablePlugin(id));
    }

    @PostMapping("/{id}/disable")
    @PreAuthorize("hasRole('SYSADMIN')")
    public R<Plugin> disablePlugin(@PathVariable Long id) {
        return R.ok(pluginService.disablePlugin(id));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('SYSADMIN')")
    public R<Void> uninstallPlugin(@PathVariable Long id) {
        pluginService.uninstallPlugin(id);
        return R.ok(null);
    }

    @PostMapping(value = "/{id}/upgrade", consumes = MediaType.APPLICATION_JSON_VALUE)
    @PreAuthorize("hasRole('SYSADMIN')")
    public R<Plugin> upgradePlugin(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String manifest = body.get("manifest");
        if (manifest == null || manifest.isEmpty()) {
            return R.fail(ErrorCode.BAD_REQUEST, "manifest 不能为空");
        }
        return R.ok(pluginService.upgradePlugin(id, manifest));
    }

    @GetMapping("/{id}/routes")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<List<PluginRoute>> getPluginRoutes(@PathVariable Long id) {
        Plugin plugin = pluginService.getPluginById(id);
        return R.ok(pluginService.getPluginRoutes(plugin.getPluginId()));
    }

    @GetMapping("/{id}/tools")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<List<PluginTool>> getPluginTools(@PathVariable Long id) {
        Plugin plugin = pluginService.getPluginById(id);
        return R.ok(pluginService.getPluginTools(plugin.getPluginId()));
    }

    @GetMapping("/{id}/webhooks")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<List<PluginWebhook>> getPluginWebhooks(@PathVariable Long id) {
        Plugin plugin = pluginService.getPluginById(id);
        return R.ok(pluginService.getPluginWebhooks(plugin.getPluginId()));
    }

    @PostMapping(value = "/{id}/config", consumes = MediaType.APPLICATION_JSON_VALUE)
    @PreAuthorize("hasRole('SYSADMIN')")
    public R<Plugin> updatePluginConfig(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String config = body.get("config");
        if (config == null) {
            return R.fail(ErrorCode.BAD_REQUEST, "config 不能为空");
        }
        return R.ok(pluginService.updatePluginConfig(id, config));
    }

    @GetMapping("/{id}/storage")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<String> getPluginStorage(@PathVariable Long id) {
        return R.ok(pluginService.getPluginStorage(id));
    }

    @PostMapping(value = "/{id}/storage", consumes = MediaType.APPLICATION_JSON_VALUE)
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<Plugin> updatePluginStorage(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String storage = body.get("storage");
        if (storage == null) {
            return R.fail(ErrorCode.BAD_REQUEST, "storage 不能为空");
        }
        return R.ok(pluginService.updatePluginStorage(id, storage));
    }

    @GetMapping("/stats")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<Map<String, Object>> getPluginStats() {
        return R.ok(pluginService.getPluginStats());
    }

    @GetMapping("/tools/enabled")
    public R<List<PluginTool>> getEnabledTools() {
        return R.ok(pluginService.getEnabledTools());
    }
}
