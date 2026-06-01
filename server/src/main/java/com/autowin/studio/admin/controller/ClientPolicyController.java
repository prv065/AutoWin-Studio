package com.autowin.studio.admin.controller;

import com.autowin.studio.admin.dto.ClientLoginResponse;
import com.autowin.studio.admin.service.ClientPolicyService;
import com.autowin.studio.common.result.R;
import com.autowin.studio.security.context.TenantContext;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/client")
@RequiredArgsConstructor
public class ClientPolicyController {

    private final ClientPolicyService clientPolicyService;

    @GetMapping("/policy/current")
    public R<ClientLoginResponse.PolicyData> getCurrentPolicy(
            @RequestParam(required = false) Integer version) {
        Long userId = TenantContext.getUserId();
        String userType = TenantContext.getUserType();
        Long orgId = TenantContext.getTenantId();

        if (userId == null) {
            return R.fail(401001, "未认证");
        }

        ClientLoginResponse.PolicyData policyData = clientPolicyService.getCurrentPolicy(userId, userType, orgId, version);
        return R.ok(policyData);
    }
}
