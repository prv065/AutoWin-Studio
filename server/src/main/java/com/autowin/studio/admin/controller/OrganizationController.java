package com.autowin.studio.admin.controller;

import com.autowin.studio.admin.dto.OrgCreateRequest;
import com.autowin.studio.admin.dto.OrgUpdateRequest;
import com.autowin.studio.admin.service.OrganizationService;
import com.autowin.studio.common.result.R;
import com.autowin.studio.dal.entity.Organization;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/orgs")
@RequiredArgsConstructor
public class OrganizationController {

    private final OrganizationService organizationService;

    @PostMapping
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<Organization> createOrg(@Valid @RequestBody OrgCreateRequest request) {
        return R.ok(organizationService.createOrg(request));
    }

    @GetMapping("/tree")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN', 'TENANT_ADMIN')")
    public R<List<Organization>> getOrgTree(@RequestParam(required = false) Long tenantId) {
        return R.ok(organizationService.listOrgTree(tenantId));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN', 'TENANT_ADMIN')")
    public R<Organization> getOrg(@PathVariable Long id) {
        return R.ok(organizationService.getOrgById(id));
    }

    @GetMapping("/{id}/sub")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN', 'TENANT_ADMIN')")
    public R<List<Organization>> getSubOrgs(@PathVariable Long id) {
        return R.ok(organizationService.getSubOrgs(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<Organization> updateOrg(@PathVariable Long id, @RequestBody OrgUpdateRequest request) {
        return R.ok(organizationService.updateOrg(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SYSADMIN')")
    public R<Void> deleteOrg(@PathVariable Long id) {
        organizationService.deleteOrg(id);
        return R.ok();
    }

    @PutMapping("/{id}/enable")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<Void> enableOrg(@PathVariable Long id) {
        organizationService.enableOrg(id);
        return R.ok();
    }

    @PutMapping("/{id}/disable")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<Void> disableOrg(@PathVariable Long id) {
        organizationService.disableOrg(id);
        return R.ok();
    }
}
