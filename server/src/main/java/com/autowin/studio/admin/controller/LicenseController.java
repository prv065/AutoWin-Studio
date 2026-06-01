package com.autowin.studio.admin.controller;

import com.autowin.studio.admin.service.LicenseService;
import com.autowin.studio.common.result.PageResult;
import com.autowin.studio.common.result.R;
import com.autowin.studio.dal.entity.License;
import com.autowin.studio.dal.entity.LicenseAllocation;
import com.autowin.studio.security.context.TenantContext;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class LicenseController {

    private final LicenseService licenseService;

    @GetMapping("/admin/licenses")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<PageResult<License>> listLicenses(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int pageSize) {
        return R.ok(licenseService.listLicenses(status, page, pageSize));
    }

    @GetMapping("/admin/licenses/{id}")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<License> getLicense(@PathVariable Long id) {
        return R.ok(licenseService.getLicenseById(id));
    }

    @PostMapping("/admin/licenses/upload")
    @PreAuthorize("hasRole('SYSADMIN')")
    public R<License> uploadLicense(@RequestParam String machineCode,
                                     @RequestParam String contactName,
                                     @RequestParam String contactPhone,
                                     @RequestParam int maxUsers,
                                     @RequestParam int maxDevices,
                                     @RequestParam String validFrom,
                                     @RequestParam String validTo,
                                     @RequestParam String modules,
                                     @RequestParam("file") MultipartFile file) throws Exception {
        return R.ok(licenseService.uploadLicense(machineCode, contactName, contactPhone,
                maxUsers, maxDevices, validFrom, validTo, modules, file));
    }

    @PostMapping("/admin/licenses/{id}/allocate")
    @PreAuthorize("hasRole('SYSADMIN')")
    public R<LicenseAllocation> allocateLicense(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        Long orgId = Long.valueOf(body.get("orgId").toString());
        int allocatedUsers = Integer.parseInt(body.get("allocatedUsers").toString());
        int allocatedDevices = Integer.parseInt(body.get("allocatedDevices").toString());
        String allocatedModules = (String) body.getOrDefault("allocatedModules", "[]");
        String validTo = (String) body.get("validTo");
        Long createdBy = TenantContext.getUserId();

        return R.ok(licenseService.allocateLicense(id, orgId, allocatedUsers,
                allocatedDevices, allocatedModules, validTo, createdBy));
    }

    @PostMapping("/admin/licenses/{id}/verify")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<Void> verifyLicense(@PathVariable Long id) {
        licenseService.verifyLicense(id);
        return R.ok();
    }

    @PostMapping("/admin/licenses/{id}/revoke")
    @PreAuthorize("hasRole('SYSADMIN')")
    public R<Void> revokeLicense(@PathVariable Long id) {
        licenseService.revokeLicense(id);
        return R.ok();
    }

    @GetMapping("/client/license/machine-code")
    public R<License> getLicenseByMachineCode(@RequestParam String machineCode) {
        return R.ok(licenseService.getLicenseByMachineCode(machineCode));
    }

    @GetMapping("/admin/licenses/{id}/allocations")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<List<LicenseAllocation>> getAllocations(@PathVariable Long id) {
        return R.ok(licenseService.getAllocationsByOrgId(id));
    }
}
