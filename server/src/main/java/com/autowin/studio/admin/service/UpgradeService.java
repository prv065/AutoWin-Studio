package com.autowin.studio.admin.service;

import com.autowin.studio.admin.service.SystemConfigService;
import com.autowin.studio.dal.entity.License;
import com.autowin.studio.dal.mapper.LicenseMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class UpgradeService {

    private final SystemConfigService systemConfigService;
    private final LicenseMapper licenseMapper;

    private static final String UPGRADE_VERSION_KEY = "system.upgrade.version";
    private static final String UPGRADE_DATE_KEY = "system.upgrade.date";
    private static final String UPGRADE_FROM_KEY = "system.upgrade.from_version";
    private static final String GRACE_PERIOD_DAYS_KEY = "system.upgrade.grace_period_days";

    public Map<String, Object> getUpgradeStatus() {
        String currentVersion = systemConfigService.getConfigValue(UPGRADE_VERSION_KEY, "1.3.0");
        String upgradeDate = systemConfigService.getConfigValue(UPGRADE_DATE_KEY, null);
        String fromVersion = systemConfigService.getConfigValue(UPGRADE_FROM_KEY, null);
        int gracePeriodDays = systemConfigService.getConfigValueAsInt(GRACE_PERIOD_DAYS_KEY, 7);

        boolean inGracePeriod = false;
        int remainingDays = 0;

        if (upgradeDate != null) {
            LocalDate upgradedAt = LocalDate.parse(upgradeDate);
            LocalDate graceEnd = upgradedAt.plusDays(gracePeriodDays);
            LocalDate today = LocalDate.now();
            inGracePeriod = !today.isAfter(graceEnd);
            remainingDays = inGracePeriod ? (int) java.time.temporal.ChronoUnit.DAYS.between(today, graceEnd) : 0;
        }

        return Map.of(
                "currentVersion", currentVersion,
                "fromVersion", fromVersion != null ? fromVersion : "unknown",
                "upgradeDate", upgradeDate != null ? upgradeDate : "",
                "gracePeriodDays", gracePeriodDays,
                "inGracePeriod", inGracePeriod,
                "remainingGraceDays", remainingDays
        );
    }

    public boolean isInGracePeriod() {
        Map<String, Object> status = getUpgradeStatus();
        return (boolean) status.get("inGracePeriod");
    }

    public boolean isLicenseRequired() {
        return !isInGracePeriod();
    }

    public boolean validateLicenseForUpgrade(String machineCode) {
        if (isInGracePeriod()) {
            return true;
        }

        Long activeCount = licenseMapper.selectCount(
                new LambdaQueryWrapper<License>()
                        .eq(License::getMachineCode, machineCode)
                        .eq(License::getStatus, "active")
                        .ge(License::getValidTo, LocalDate.now()));

        return activeCount > 0;
    }

    public void recordUpgrade(String fromVersion) {
        systemConfigService.upsertConfig(UPGRADE_VERSION_KEY, "1.3.0", "string", "当前系统版本", 1);
        systemConfigService.upsertConfig(UPGRADE_DATE_KEY, LocalDate.now().toString(), "string", "升级日期", 0);
        if (fromVersion != null) {
            systemConfigService.upsertConfig(UPGRADE_FROM_KEY, fromVersion, "string", "升级前版本", 0);
        }
        log.info("Upgrade recorded: from {} to 1.3.0", fromVersion);
    }
}
