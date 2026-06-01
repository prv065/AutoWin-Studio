package com.autowin.studio.admin.controller;

import com.autowin.studio.admin.service.ClientVersionService;
import com.autowin.studio.common.result.PageResult;
import com.autowin.studio.common.result.R;
import com.autowin.studio.dal.entity.ClientVersion;
import com.autowin.studio.security.aspect.OpLog;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ClientVersionController {

    private final ClientVersionService clientVersionService;

    @GetMapping("/admin/versions")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<PageResult<ClientVersion>> listVersions(
            @RequestParam(required = false) Long tenantId,
            @RequestParam(required = false) String platform,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int pageSize) {
        return R.ok(clientVersionService.listVersions(tenantId, platform, status, page, pageSize));
    }

    @GetMapping("/admin/versions/{id}")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<ClientVersion> getVersion(@PathVariable Long id) {
        return R.ok(clientVersionService.getVersionById(id));
    }

    @PostMapping("/admin/versions")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "create_version", module = "client_version", targetType = "version")
    public R<ClientVersion> createVersion(@RequestBody ClientVersion version) {
        return R.ok(clientVersionService.createVersion(version));
    }

    @PutMapping("/admin/versions/{id}")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "update_version", module = "client_version", targetType = "version")
    public R<ClientVersion> updateVersion(@PathVariable Long id, @RequestBody ClientVersion version) {
        return R.ok(clientVersionService.updateVersion(id, version));
    }

    @DeleteMapping("/admin/versions/{id}")
    @PreAuthorize("hasRole('SYSADMIN')")
    @OpLog(action = "delete_version", module = "client_version", targetType = "version")
    public R<Void> deleteVersion(@PathVariable Long id) {
        clientVersionService.deleteVersion(id);
        return R.ok();
    }

    @PostMapping("/admin/versions/{id}/publish")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "publish_version", module = "client_version", targetType = "version")
    public R<ClientVersion> publishVersion(@PathVariable Long id) {
        return R.ok(clientVersionService.publishVersion(id));
    }

    @PostMapping("/admin/versions/{id}/offline")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "offline_version", module = "client_version", targetType = "version")
    public R<ClientVersion> offlineVersion(@PathVariable Long id) {
        return R.ok(clientVersionService.offlineVersion(id));
    }

    @PostMapping("/admin/versions/{id}/grayscale")
    @PreAuthorize("hasRole('SYSADMIN')")
    @OpLog(action = "start_grayscale", module = "client_version", targetType = "version")
    public R<ClientVersion> startGrayscale(@PathVariable Long id, @RequestBody Map<String, Integer> body) {
        return R.ok(clientVersionService.startGrayscale(id, body.get("percentage")));
    }

    @PostMapping("/admin/versions/{id}/grayscale/stop")
    @PreAuthorize("hasRole('SYSADMIN')")
    @OpLog(action = "stop_grayscale", module = "client_version", targetType = "version")
    public R<ClientVersion> stopGrayscale(@PathVariable Long id) {
        return R.ok(clientVersionService.stopGrayscale(id));
    }

    @GetMapping("/client/version-check")
    public R<ClientVersion> checkUpdate(
            @RequestParam String currentVersion,
            @RequestParam String platform,
            @RequestParam(required = false) Long tenantId,
            @RequestParam(required = false) String deviceId) {
        return R.ok(clientVersionService.checkUpdate(currentVersion, platform, tenantId, deviceId));
    }

    @PostMapping("/download/{id}/track")
    public R<Void> trackDownload(@PathVariable Long id) {
        clientVersionService.recordDownload(id);
        return R.ok();
    }
}
