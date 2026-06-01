package com.autowin.studio.admin.controller;

import com.autowin.studio.admin.service.ClientPackageService;
import com.autowin.studio.common.result.PageResult;
import com.autowin.studio.common.result.R;
import com.autowin.studio.dal.entity.ClientPackage;
import com.autowin.studio.security.aspect.OpLog;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ClientPackageController {

    private final ClientPackageService clientPackageService;

    @GetMapping("/admin/client-packages")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<PageResult<ClientPackage>> listPackages(
            @RequestParam(required = false) String platform,
            @RequestParam(required = false) String channel,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int pageSize) {
        return R.ok(clientPackageService.listPackages(platform, channel, status, page, pageSize));
    }

    @GetMapping("/admin/client-packages/{id}")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<ClientPackage> getPackage(@PathVariable Long id) {
        return R.ok(clientPackageService.getPackageById(id));
    }

    @PostMapping("/admin/client-packages")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "create_client_package", module = "client_package", targetType = "client_package")
    public R<ClientPackage> createPackage(@RequestBody ClientPackage pkg) {
        return R.ok(clientPackageService.createPackage(pkg));
    }

    @PutMapping("/admin/client-packages/{id}")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "update_client_package", module = "client_package", targetType = "client_package")
    public R<ClientPackage> updatePackage(@PathVariable Long id, @RequestBody ClientPackage pkg) {
        return R.ok(clientPackageService.updatePackage(id, pkg));
    }

    @DeleteMapping("/admin/client-packages/{id}")
    @PreAuthorize("hasRole('SYSADMIN')")
    @OpLog(action = "delete_client_package", module = "client_package", targetType = "client_package")
    public R<Void> deletePackage(@PathVariable Long id) {
        clientPackageService.deletePackage(id);
        return R.ok();
    }

    @PostMapping("/admin/client-packages/{id}/publish")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "publish_client_package", module = "client_package", targetType = "client_package")
    public R<ClientPackage> publishPackage(@PathVariable Long id) {
        return R.ok(clientPackageService.publishPackage(id));
    }

    @PostMapping("/admin/client-packages/{id}/disable")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "disable_client_package", module = "client_package", targetType = "client_package")
    public R<ClientPackage> disablePackage(@PathVariable Long id) {
        return R.ok(clientPackageService.disablePackage(id));
    }

    @GetMapping("/client/package-check")
    public R<ClientPackage> checkPackageUpdate(
            @RequestParam String platform,
            @RequestParam(required = false) String channel,
            @RequestParam(required = false) String currentVersion) {
        return R.ok(clientPackageService.getLatestPackage(platform, channel, currentVersion));
    }

    @PostMapping("/download/{id}")
    public R<Map<String, Object>> downloadPackage(@PathVariable Long id) {
        ClientPackage pkg = clientPackageService.recordDownload(id);
        return R.ok(Map.of(
                "fileUrl", pkg.getFileUrl(),
                "fileSize", pkg.getFileSize(),
                "fileHash", pkg.getFileHash(),
                "version", pkg.getVersion()));
    }
}
