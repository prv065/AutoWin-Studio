package com.autowin.studio.admin.controller;

import com.autowin.studio.admin.service.AlertService;
import com.autowin.studio.common.result.PageResult;
import com.autowin.studio.common.result.R;
import com.autowin.studio.dal.entity.AlertRecord;
import com.autowin.studio.dal.entity.AlertRule;
import com.autowin.studio.dal.entity.AlertSilence;
import com.autowin.studio.dal.entity.SystemMetric;
import com.autowin.studio.security.aspect.OpLog;
import com.autowin.studio.security.context.TenantContext;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class AlertController {

    private final AlertService alertService;

    @GetMapping("/admin/alert/rules")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<PageResult<AlertRule>> listRules(
            @RequestParam(required = false) Long orgId,
            @RequestParam(required = false) String metricType,
            @RequestParam(required = false) Integer enabled,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int pageSize) {
        return R.ok(alertService.listRules(orgId, metricType, enabled, page, pageSize));
    }

    @GetMapping("/admin/alert/rules/{id}")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<AlertRule> getRule(@PathVariable Long id) {
        return R.ok(alertService.getRuleById(id));
    }

    @PostMapping("/admin/alert/rules")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "create_alert_rule", module = "alert", targetType = "alert_rule")
    public R<AlertRule> createRule(@RequestBody AlertRule rule) {
        return R.ok(alertService.createRule(rule));
    }

    @PutMapping("/admin/alert/rules/{id}")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "update_alert_rule", module = "alert", targetType = "alert_rule")
    public R<AlertRule> updateRule(@PathVariable Long id, @RequestBody AlertRule rule) {
        return R.ok(alertService.updateRule(id, rule));
    }

    @DeleteMapping("/admin/alert/rules/{id}")
    @PreAuthorize("hasRole('SYSADMIN')")
    @OpLog(action = "delete_alert_rule", module = "alert", targetType = "alert_rule")
    public R<Void> deleteRule(@PathVariable Long id) {
        alertService.deleteRule(id);
        return R.ok();
    }

    @GetMapping("/admin/alert/records")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<PageResult<AlertRecord>> listRecords(
            @RequestParam(required = false) Long orgId,
            @RequestParam(required = false) String severity,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long ruleId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int pageSize) {
        return R.ok(alertService.listRecords(orgId, severity, status, ruleId, page, pageSize));
    }

    @PostMapping("/admin/alert/records/{id}/acknowledge")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "acknowledge_alert", module = "alert", targetType = "alert_record")
    public R<AlertRecord> acknowledgeAlert(@PathVariable Long id) {
        Long userId = TenantContext.getUserId();
        return R.ok(alertService.acknowledgeAlert(id, userId));
    }

    @PostMapping("/admin/alert/records/{id}/resolve")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    @OpLog(action = "resolve_alert", module = "alert", targetType = "alert_record")
    public R<AlertRecord> resolveAlert(@PathVariable Long id) {
        return R.ok(alertService.resolveAlert(id));
    }

    @GetMapping("/admin/alert/stats")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<Map<String, Object>> getAlertStats(
            @RequestParam(required = false) Long orgId) {
        return R.ok(alertService.getAlertStats(orgId));
    }

    @GetMapping("/admin/metrics")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<List<SystemMetric>> getMetrics(
            @RequestParam(required = false) String metricName,
            @RequestParam(required = false) String source,
            @RequestParam(defaultValue = "100") int limit) {
        return R.ok(alertService.getMetrics(metricName, source, limit));
    }

    @GetMapping("/admin/alert/silences")
    @PreAuthorize("hasAnyRole('SYSADMIN', 'ORG_ADMIN')")
    public R<PageResult<AlertSilence>> listSilences(
            @RequestParam(required = false) Long orgId,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int pageSize) {
        return R.ok(alertService.listSilences(orgId, status, page, pageSize));
    }

    @PostMapping("/admin/alert/silences")
    @PreAuthorize("hasRole('SYSADMIN')")
    @OpLog(action = "create_alert_silence", module = "alert", targetType = "alert_silence")
    public R<AlertSilence> createSilence(@RequestBody AlertSilence silence) {
        return R.ok(alertService.createSilence(silence));
    }

    @PostMapping("/admin/alert/silences/{id}/cancel")
    @PreAuthorize("hasRole('SYSADMIN')")
    @OpLog(action = "cancel_alert_silence", module = "alert", targetType = "alert_silence")
    public R<AlertSilence> cancelSilence(@PathVariable Long id) {
        return R.ok(alertService.cancelSilence(id));
    }
}
