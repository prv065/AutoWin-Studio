package com.autowin.studio.admin.controller;

import com.autowin.studio.admin.service.UpgradeService;
import com.autowin.studio.common.result.R;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class UpgradeController {

    private final UpgradeService upgradeService;

    @GetMapping("/client/upgrade/status")
    public R<Map<String, Object>> getUpgradeStatus() {
        return R.ok(upgradeService.getUpgradeStatus());
    }

    @GetMapping("/client/upgrade/license-check")
    public R<Map<String, Object>> checkLicenseRequirement(
            @RequestParam(required = false) String machineCode) {
        boolean required = upgradeService.isLicenseRequired();
        boolean valid = upgradeService.validateLicenseForUpgrade(machineCode != null ? machineCode : "");
        return R.ok(Map.of(
                "licenseRequired", required,
                "licenseValid", valid,
                "inGracePeriod", upgradeService.isInGracePeriod()));
    }
}
