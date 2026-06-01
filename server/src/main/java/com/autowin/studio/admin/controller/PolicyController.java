package com.autowin.studio.admin.controller;

import com.autowin.studio.admin.service.PolicyService;
import com.autowin.studio.common.result.PageResult;
import com.autowin.studio.common.result.R;
import com.autowin.studio.dal.entity.Policy;
import com.autowin.studio.dal.entity.PolicyFeature;
import com.autowin.studio.dal.entity.PolicyTarget;
import com.autowin.studio.security.aspect.OpLog;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/policies")
@RequiredArgsConstructor
public class PolicyController {

    private final PolicyService policyService;

    @GetMapping
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<PageResult<Policy>> listPolicies(
            @RequestParam(required = false) Long orgId,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int pageSize) {
        return R.ok(policyService.listPolicies(orgId, type, status, keyword, page, pageSize));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<Policy> getPolicy(@PathVariable Long id) {
        return R.ok(policyService.getPolicyById(id));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "create_policy", module = "policy", targetType = "policy")
    public R<Policy> createPolicy(@RequestBody Policy policy) {
        return R.ok(policyService.createPolicy(policy));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "update_policy", module = "policy", targetType = "policy")
    public R<Policy> updatePolicy(@PathVariable Long id, @RequestBody Policy policy) {
        return R.ok(policyService.updatePolicy(id, policy));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('SYSADMIN')")
    @OpLog(action = "delete_policy", module = "policy", targetType = "policy")
    public R<Void> deletePolicy(@PathVariable Long id) {
        policyService.deletePolicy(id);
        return R.ok();
    }

    @PostMapping("/{id}/publish")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "publish_policy", module = "policy", targetType = "policy")
    public R<Policy> publishPolicy(@PathVariable Long id) {
        return R.ok(policyService.publishPolicyWithFeatures(id));
    }

    @PostMapping("/{id}/disable")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "disable_policy", module = "policy", targetType = "policy")
    public R<Policy> disablePolicy(@PathVariable Long id) {
        return R.ok(policyService.disablePolicy(id));
    }

    @GetMapping("/{id}/targets")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<List<PolicyTarget>> getTargets(@PathVariable Long id) {
        return R.ok(policyService.getPolicyTargets(id));
    }

    @PostMapping("/{id}/targets")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "add_policy_target", module = "policy", targetType = "policy_target")
    public R<PolicyTarget> addTarget(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        String targetType = (String) body.get("targetType");
        Long targetId = Long.valueOf(body.get("targetId").toString());
        return R.ok(policyService.addTarget(id, targetType, targetId));
    }

    @DeleteMapping("/{policyId}/targets/{targetId}")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "remove_policy_target", module = "policy", targetType = "policy_target")
    public R<Void> removeTarget(@PathVariable Long policyId, @PathVariable Long targetId) {
        policyService.removeTarget(policyId, targetId);
        return R.ok();
    }

    @GetMapping("/effective")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN', 'TENANT_ADMIN')")
    public R<List<Policy>> getEffectivePolicies(
            @RequestParam Long orgId,
            @RequestParam(required = false) String type) {
        return R.ok(policyService.getEffectivePolicies(orgId, type));
    }

    @GetMapping("/{id}/features")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<List<PolicyFeature>> getPolicyFeatures(@PathVariable Long id) {
        return R.ok(policyService.getPolicyFeatures(id));
    }

    @PutMapping("/{id}/features")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "update_policy_features", module = "policy", targetType = "policy_feature")
    public R<List<PolicyFeature>> setPolicyFeatures(@PathVariable Long id,
                                                      @RequestBody List<PolicyFeature> features) {
        return R.ok(policyService.setPolicyFeatures(id, features));
    }

    @PatchMapping("/{id}/features/{featureId}")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "toggle_policy_feature", module = "policy", targetType = "policy_feature")
    public R<PolicyFeature> toggleFeature(@PathVariable Long id, @PathVariable String featureId,
                                            @RequestBody Map<String, Boolean> body) {
        boolean enabled = body.getOrDefault("enabled", true);
        return R.ok(policyService.updateFeatureEnabled(id, featureId, enabled));
    }
}
