package com.autowin.studio.admin.controller;

import com.autowin.studio.admin.service.PaasService;
import com.autowin.studio.common.result.PageResult;
import com.autowin.studio.common.result.R;
import com.autowin.studio.dal.entity.Organization;
import com.autowin.studio.dal.entity.PaasAdmin;
import com.autowin.studio.dal.entity.TenantQuota;
import com.autowin.studio.security.aspect.OpLog;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/paas")
@RequiredArgsConstructor
public class PaasController {

    private final PaasService paasService;

    @GetMapping("/admins")
    @PreAuthorize("hasRole('PAAS_ADMIN')")
    public R<PageResult<PaasAdmin>> listAdmins(
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int pageSize) {
        return R.ok(paasService.listPaasAdmins(keyword, page, pageSize));
    }

    @PostMapping("/admins")
    @PreAuthorize("hasRole('PAAS_ADMIN')")
    @OpLog(action = "create_paas_admin", module = "paas", targetType = "paas_admin")
    public R<PaasAdmin> createAdmin(@RequestBody Map<String, String> body) {
        return R.ok(paasService.createPaasAdmin(
                body.get("username"), body.get("password"), body.get("displayName"),
                body.get("role"), body.get("email"), body.get("phone")));
    }

    @PutMapping("/admins/{id}")
    @PreAuthorize("hasRole('PAAS_ADMIN')")
    @OpLog(action = "update_paas_admin", module = "paas", targetType = "paas_admin")
    public R<PaasAdmin> updateAdmin(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        return R.ok(paasService.updatePaasAdmin(id,
                (String) body.get("displayName"),
                (String) body.get("email"),
                (String) body.get("phone"),
                body.get("status") != null ? Integer.valueOf(body.get("status").toString()) : null));
    }

    @PutMapping("/admins/{id}/reset-password")
    @PreAuthorize("hasRole('PAAS_ADMIN')")
    @OpLog(action = "reset_paas_admin_password", module = "paas", targetType = "paas_admin")
    public R<Void> resetAdminPassword(@PathVariable Long id, @RequestBody Map<String, String> body) {
        paasService.resetPaasAdminPassword(id, body.get("newPassword"));
        return R.ok();
    }

    @DeleteMapping("/admins/{id}")
    @PreAuthorize("hasRole('PAAS_ADMIN')")
    @OpLog(action = "delete_paas_admin", module = "paas", targetType = "paas_admin")
    public R<Void> deleteAdmin(@PathVariable Long id) {
        paasService.deletePaasAdmin(id);
        return R.ok();
    }

    @GetMapping("/tenants")
    @PreAuthorize("hasRole('PAAS_ADMIN')")
    public R<PageResult<Organization>> listTenants(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Integer status,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int pageSize) {
        return R.ok(paasService.listTenants(keyword, status, page, pageSize));
    }

    @PostMapping("/tenants")
    @PreAuthorize("hasRole('PAAS_ADMIN')")
    @OpLog(action = "create_tenant", module = "paas", targetType = "tenant")
    public R<Organization> createTenant(@RequestBody Map<String, String> body) {
        return R.ok(paasService.createTenant(body.get("name"), body.get("description")));
    }

    @GetMapping("/tenants/{orgId}/quota")
    @PreAuthorize("hasRole('PAAS_ADMIN')")
    public R<TenantQuota> getTenantQuota(@PathVariable Long orgId) {
        return R.ok(paasService.getTenantQuota(orgId));
    }

    @PutMapping("/tenants/{orgId}/quota")
    @PreAuthorize("hasRole('PAAS_ADMIN')")
    @OpLog(action = "update_tenant_quota", module = "paas", targetType = "tenant_quota")
    public R<TenantQuota> updateTenantQuota(@PathVariable Long orgId, @RequestBody Map<String, Integer> body) {
        return R.ok(paasService.updateTenantQuota(orgId,
                body.get("maxUsers"), body.get("maxDevices"),
                body.get("maxStorageMb"), body.get("maxApiCallsPerDay")));
    }

    @PostMapping("/tenants/{orgId}/enable")
    @PreAuthorize("hasRole('PAAS_ADMIN')")
    @OpLog(action = "enable_tenant", module = "paas", targetType = "tenant")
    public R<Void> enableTenant(@PathVariable Long orgId) {
        paasService.enableTenant(orgId);
        return R.ok();
    }

    @PostMapping("/tenants/{orgId}/disable")
    @PreAuthorize("hasRole('PAAS_ADMIN')")
    @OpLog(action = "disable_tenant", module = "paas", targetType = "tenant")
    public R<Void> disableTenant(@PathVariable Long orgId) {
        paasService.disableTenant(orgId);
        return R.ok();
    }
}
